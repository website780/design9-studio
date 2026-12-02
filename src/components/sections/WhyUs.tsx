"use client";
import { useEffect, useRef } from "react";
import { about, photos, whyUs } from "@/lib/content";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "@/lib/gsap";
import { useStore } from "@/lib/store";

// one photograph per reason; the first opens to the full screen before the list begins
const PHOTOS = photos.why;
const ITEMS = whyUs.items.map((it, i) => {
  const words = it.title.split(" ");
  return { ...it, lines: [words[0], words.slice(1).join(" ")], ...PHOTOS[i] };
});
const N = ITEMS.length;
const [hero1, hero2] = about.title.split(", ");

// scroll thresholds inside the pinned stage
const OPEN_END = 0.14; // the photo has opened to the full screen
const HERO_AT = 0.17; // the large headline rises
const LIST_AT = 0.4; // the photo shrinks into the middle and the list begins

type Slot = { left: string; top: string; width: string; height: string; borderRadius: number };

/**
 * Why choose us, as in the reference:
 * a quiet serif headline on white → one pinned stage where a photo enters as a rounded portrait
 * card, opens to the full screen with a large white headline, then shrinks into the middle.
 * Each reason follows: the photo moves up to the small top-left frame, the next one grows from
 * the bottom-right frame into the middle, and the words change line by line.
 */
export default function WhyUs() {
  const intro = useRef<HTMLDivElement>(null);
  const sec = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const ready = useStore((s) => s.ready);

  useEffect(() => {
    if (!ready) return;
    const el = sec.current!;
    const st = stage.current!;
    const reduce = prefersReducedMotion();

    const ctx = gsap.context(() => {
      // the serif headline: letters rise out of masks
      const head = intro.current!.querySelector<HTMLElement>(".why-intro__title")!;
      SplitText.create(head, {
        type: "words,chars",
        mask: "chars",
        charsClass: "sc",
        autoSplit: true,
        onSplit: (self) =>
          gsap.from(self.chars, {
            yPercent: 110,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.018,
            scrollTrigger: { trigger: head, start: "top 80%", once: true },
          }),
      });

      const boxes = gsap.utils.toArray<HTMLElement>(".rm-box", st);
      const imgs = boxes.map((b) => b.querySelector<HTMLElement>(".rm-img")!);
      const texts = gsap.utils.toArray<HTMLElement>(".rm-text", st).map((t) => t.querySelectorAll(".rm-piece"));
      const heroPieces = st.querySelectorAll(".rm-hero .rm-piece");
      const heroWrap = st.querySelector(".rm-hero");
      const label = st.querySelector(".rm-label");
      const counter = st.querySelector(".rm-count-col");

      const wide = () => window.innerWidth >= 900;
      const FULL: Slot = { left: "0%", top: "0%", width: "100%", height: "100%", borderRadius: 0 };
      const main = (): Slot =>
        wide()
          ? { left: "27%", top: "3.4%", width: "45%", height: "93.2%", borderRadius: 28 }
          : { left: "4%", top: "10%", width: "92%", height: "45%", borderRadius: 22 };
      const prev = (): Slot => ({ left: "16.6%", top: "3.4%", width: "8.6%", height: "18%", borderRadius: 18 });
      const next = (): Slot => ({ left: "74%", top: "78.6%", width: "8.6%", height: "18%", borderRadius: 18 });
      const thumbs = () => (wide() ? 1 : 0);

      /** where photo k sits while step i is showing (i < 0: the full-screen opening) */
      const place = (i: number, k: number) => {
        if (i < 0) return k === 0 ? { ...FULL, autoAlpha: 1 } : { ...next(), autoAlpha: 0 };
        if (k === i) return { ...main(), autoAlpha: 1 };
        if (k === i + 1) return { ...next(), autoAlpha: thumbs() };
        if (k === i - 1) return { ...prev(), autoAlpha: thumbs() };
        return k < i ? { ...prev(), autoAlpha: 0 } : { ...next(), autoAlpha: 0 };
      };

      let cur = -3;
      const apply = (i: number, instant = false) => {
        if (i === cur) return;
        const was = cur;
        cur = i;
        const d = instant || reduce ? 0 : 1.15;
        const list = Math.max(i, -1);
        boxes.forEach((b, k) => {
          gsap.to(b, {
            ...place(list, k),
            zIndex: k === i ? 3 : k === i + 1 ? 4 : 2,
            duration: d,
            ease: "expo.inOut",
            overwrite: "auto",
          });
          gsap.to(imgs[k], { scale: i < 0 || k === i ? 1 : 1.2, duration: d, ease: "expo.inOut", overwrite: "auto" });
        });

        texts.forEach((pieces, k) => {
          const y = k === i ? 0 : k < i ? -140 : 140;
          if (d === 0) return gsap.set(pieces, { yPercent: y });
          if (k === i) {
            gsap.fromTo(
              pieces,
              { yPercent: was > i ? -140 : 140 },
              { yPercent: 0, duration: 1, stagger: 0.06, delay: 0.4, ease: "expo.out", overwrite: true }
            );
          } else if (k === was) {
            gsap.to(pieces, { yPercent: y, duration: 0.55, stagger: 0.035, ease: "power3.in", overwrite: true });
          } else gsap.set(pieces, { yPercent: y });
        });

        const hy = i === -1 ? 0 : i < -1 ? 140 : -140;
        if (d === 0) gsap.set(heroPieces, { yPercent: hy });
        else
          gsap.to(heroPieces, {
            yPercent: hy,
            duration: i === -1 ? 1.1 : 0.6,
            stagger: 0.06,
            ease: i === -1 ? "expo.out" : "power3.in",
            overwrite: true,
          });
        // the hero line's soft shadow would otherwise linger as faint bars under the reasons
        gsap.to(heroWrap, { autoAlpha: i === -1 ? 1 : 0, duration: i === -1 ? d * 0.3 : d * 0.5, delay: i === -1 ? 0 : d * 0.3, overwrite: true });
        gsap.to(label, { autoAlpha: i >= 0 ? 1 : 0, duration: d * 0.6, overwrite: true });
        gsap.to(counter, { yPercent: (-100 * Math.max(i, 0)) / N, duration: d * 0.9, ease: "expo.inOut", overwrite: true });
        st.dataset.header = i === -1 ? "dark" : "light"; // white type only over the full-screen photo
      };

      const step = (p: number) =>
        p < HERO_AT ? -2 : p < LIST_AT ? -1 : Math.min(N - 1, Math.floor(((p - LIST_AT) / (1 - LIST_AT)) * N));

      // opening: the first photo grows from a portrait card to the full screen, the stage warms to paper
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: true,
          onUpdate: (s) => apply(step(s.progress)),
          onRefresh: (s) => {
            const i = step(s.progress);
            cur = -3;
            apply(i, true);
          },
        },
      });
      tl.fromTo(
        boxes[0],
        { clipPath: "inset(24% 32% 24% 32% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: OPEN_END, ease: "power2.inOut" },
        0
      )
        .fromTo(boxes[0].querySelector(".rm-zoom"), { scale: 1.3 }, { scale: 1, duration: OPEN_END, ease: "power2.out" }, 0)
        .fromTo(st, { backgroundColor: "#ffffff" }, { backgroundColor: "#ede6d6", duration: 0.08 }, 0.12)
        .to({}, { duration: 1 - 0.2 }, 0.2);

      apply(step(0), true);
      ScrollTrigger.refresh();
    }, el);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section id="why" className="why">
      <div ref={intro} className="why-intro">
        <div className="why-intro__clouds" aria-hidden>
          <i />
          <i />
          <i />
        </div>
        <div className="why-intro__copy">
          <p className="label">{whyUs.eyebrow}</p>
          <h2 className="why-intro__title">
            {whyUs.title.split(", ")[0]}, {whyUs.title.split(", ")[1]}.
          </h2>
          <p className="why-intro__lead" data-reveal="fade">
            {whyUs.intro}
          </p>
        </div>
      </div>

      <div ref={sec} className="rm" style={{ height: `${N * 110 + 240}svh` }}>
        <div ref={stage} className="rm__stage" data-header="light">
          <div className="rm__photos">
            {ITEMS.map((it, k) => (
              <div key={it.title} className="rm-box">
                <div className="rm-zoom">
                  <img className="rm-img" src={it.src} alt="" loading={k === 0 ? "eager" : "lazy"} />
                </div>
              </div>
            ))}
          </div>

          {/* "Why Choose Us" is said once, above the intro heading; the counter numbers the reasons */}
          <div className="rm-hero">
            <h3 className="rm-hero__title">
              <span className="rm-m">
                <span className="rm-piece">{hero1},</span>
              </span>
              <span className="rm-m">
                <span className="rm-piece">{hero2}.</span>
              </span>
            </h3>
          </div>

          <div className="rm-texts">
            {ITEMS.map((it) => (
              <div key={it.title} className="rm-text">
                <h3 className="rm-text__title">
                  {it.lines.map((l) => (
                    <span key={l} className="rm-m">
                      <span className="rm-piece">{l}</span>
                    </span>
                  ))}
                </h3>
                <span className="rm-m">
                  <p className="rm-piece rm-text__body">{it.body}</p>
                </span>
                <span className="rm-m">
                  <p className="rm-piece rm-text__tags">{it.tags}</p>
                </span>
              </div>
            ))}
          </div>

          <p className="rm-label">
            <span>Why Design 9</span>
            <span className="rm-count">
              <span className="rm-count__win">
                <span className="rm-count-col">
                  {ITEMS.map((_, k) => (
                    <span key={k}>{String(k + 1).padStart(2, "0")}</span>
                  ))}
                </span>
              </span>
              <span className="rm-count__of">/ {String(N).padStart(2, "0")}</span>
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
