"use client";
import { useEffect, useRef } from "react";
import Arrow from "../Arrow";
import { about, hero, photos } from "@/lib/content";
import { gsap, prefersReducedMotion } from "@/lib/gsap";
import { useStore } from "@/lib/store";

// the photographs in the box (full-size, so they stay sharp at full screen)
const SLIDES = photos.aboutBox;

// scattered around the box (position and size in % of the screen; side = which way it leaves)
const TILES = [
  { src: photos.aboutTiles[0], l: -1, t: 14, w: 26, h: 43, r: -4, side: -1 },
  { src: photos.aboutTiles[1], l: 51, t: 1, w: 16, h: 21, r: -6, side: 1 },
  { src: photos.aboutTiles[2], l: 72.5, t: 12.5, w: 27.5, h: 36, r: 7, side: 1 },
  { src: photos.aboutTiles[3], l: 1.7, t: 61, w: 20.5, h: 24, r: 3, side: -1 },
  { src: photos.aboutTiles[4], l: 25, t: 71, w: 22, h: 27, r: -2, side: -1 },
  { src: photos.aboutTiles[5], l: 73.5, t: 54, w: 26, h: 42, r: -4, side: 1 },
];

const WORDS = `${hero.intro.split(". ")[0]}.`.split(" ");

type Box = { left: number; top: number; width: number; height: number };

/**
 * About, as one pinned scene:
 * photographs lie scattered around a box → they slide away and the box opens to the full screen
 * (arrows to look through the photos) → the statement fades in and the box flies into the empty
 * slot at the start of the sentence while the words rise → a hairline draws, the copy follows.
 */
export default function About() {
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const cur = useRef(0);
  const ready = useStore((s) => s.ready);

  useEffect(() => {
    if (!ready) return;
    const el = sec.current!;
    const st = stage.current!;
    const b = box.current!;
    const rect = (sel: string): Box => {
      const s = st.getBoundingClientRect();
      const r = st.querySelector(sel)?.getBoundingClientRect(); // gone only mid-remount (hot reload)
      if (!r) return { left: 0, top: 0, width: 0, height: 0 };
      return { left: r.left - s.left, top: r.top - s.top, width: r.width, height: r.height };
    };
    const center = () => rect(".ab__slot-center");
    const full = () => rect(".ab__slot-full");
    const inline = () => rect(".ab__slot");
    const fit = (f: () => Box) => ({
      left: () => f().left,
      top: () => f().top,
      width: () => f().width,
      height: () => f().height,
    });

    const ctx = gsap.context(() => {
      gsap.set(".ab__tile", { rotation: (i) => TILES[i].r });
      gsap.set(".ab__slide", { xPercent: (i) => (i === 0 ? 0 : 100), zIndex: (i) => (i === 0 ? 2 : 1) });

      if (prefersReducedMotion()) {
        gsap.set(".ab__gallery, .ab__arrows", { autoAlpha: 0 });
        gsap.set(".ab__text", { opacity: 1 });
        gsap.set(b, { ...inline(), borderRadius: 8 });
        gsap.set(".ab__rule", { scaleX: 1 });
        return;
      }

      // as this section rises over the hero (measured on the reference, in scroll from first move):
      // fog rises and thickens 0–220px, a cream wash settles 250–400px, the gallery title arrives
      // 330–520px, then the photos one after another 400–750px and the centre photo 400–530px
      const at = (from: string, to: string) => ({ trigger: el, start: `top ${from}`, end: `top ${to}`, scrub: true });
      gsap.fromTo(".ab__cloud--1", { opacity: 0, yPercent: 20 }, { opacity: 1, yPercent: -20, ease: "none", scrollTrigger: at("bottom", "75%") });
      gsap.fromTo(".ab__cloud--2", { yPercent: 10 }, { yPercent: -30, ease: "none", scrollTrigger: at("bottom", "75%") });
      gsap.fromTo(".ab__cloud--2", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: at("bottom", "85%") });
      gsap.fromTo(".ab__wash", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: at("72%", "55%") });
      gsap.fromTo(".ab__title", { opacity: 0, y: 56, scale: 0.86 }, { opacity: 1, y: 0, scale: 1, ease: "power2.out", scrollTrigger: at("63%", "42%") });
      gsap.fromTo(".ab__box", { opacity: 0 }, { opacity: 1, ease: "none", scrollTrigger: at("55%", "41%") });
      gsap.fromTo(
        ".ab__tile-in",
        { opacity: 0, y: 56, scale: 0.86 },
        { opacity: 1, y: 0, scale: 1, ease: "power2.out", stagger: 0.12, scrollTrigger: at("55%", "16%") }
      );

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
      });
      tl.fromTo(b, { ...fit(center), borderRadius: 12 }, { ...fit(center), borderRadius: 12, duration: 0.01 }, 0)
        // 1 · the scattered photos slide out to the sides, the gallery fades
        .fromTo(".ab__tile", { x: 0, scale: 1 }, { x: (i) => TILES[i].side * window.innerWidth * 0.48, scale: 0.9, duration: 0.16, ease: "power1.in" }, 0)
        .fromTo(".ab__gallery", { opacity: 1 }, { opacity: 0, duration: 0.1 }, 0.04)
        // 2 · the box opens to the full screen
        .fromTo(b, { ...fit(center), borderRadius: 12 }, { ...fit(full), borderRadius: 24, duration: 0.2, ease: "power2.inOut", immediateRender: false }, 0.08)
        .fromTo(".ab__arrows", { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.001 }, 0)
        // 3 · hold on the photos, then the statement appears
        .to(".ab__arrows", { autoAlpha: 0, duration: 0.04 }, 0.46)
        .fromTo(".ab__text", { opacity: 0 }, { opacity: 1, duration: 0.06 }, 0.5)
        // 4 · the box flies into the slot in the sentence while the words rise
        .fromTo(b, { ...fit(full), borderRadius: 24 }, { ...fit(inline), borderRadius: 8, duration: 0.22, ease: "power3.inOut", immediateRender: false }, 0.53)
        .fromTo(".ab__w", { yPercent: 110 }, { yPercent: 0, duration: 0.1, stagger: { amount: 0.2 }, ease: "power2.out" }, 0.56)
        // 5 · the hairline draws, the copy follows
        .fromTo(".ab__rule", { scaleX: 0 }, { scaleX: 1, duration: 0.12 }, 0.78)
        .fromTo(".ab__copy", { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.08 }, 0.86)
        .to({}, { duration: 0.06 }, 0.94);
    }, el);
    return () => ctx.revert();
  }, [ready]);

  // arrows: the next photo slides in from the right over the current one
  const step = (d: number) => {
    const slides = gsap.utils.toArray<HTMLElement>(".ab__slide", box.current!);
    const from = cur.current;
    const to = (from + d + slides.length) % slides.length;
    cur.current = to;
    gsap.set(slides, { zIndex: 1 });
    gsap.set(slides[from], { zIndex: 2 });
    gsap.set(slides[to], { zIndex: 3 });
    gsap.fromTo(slides[to], { xPercent: d > 0 ? 100 : -100 }, { xPercent: 0, duration: 1.1, ease: "expo.inOut" });
    gsap.fromTo(slides[from], { xPercent: 0 }, { xPercent: d > 0 ? -30 : 30, duration: 1.1, ease: "expo.inOut" });
  };

  return (
    <section id="about" ref={sec} className="ab">
      <div className="ab__fog" aria-hidden>
        <img className="ab__cloud ab__cloud--1" src="/assets/fx/fog-1.webp" alt="" />
        <img className="ab__cloud ab__cloud--2" src="/assets/fx/fog-2.webp" alt="" />
      </div>
      <div className="ab__wash" aria-hidden />
      <div ref={stage} className="ab__stage">
        <i className="ab__slot-center" aria-hidden />
        <i className="ab__slot-full" aria-hidden />

        <div className="ab__gallery" aria-hidden>
          <p className="ab__title">
            A space that truly
            <br />
            feels like yours.
          </p>
          {TILES.map((t, i) => (
            <div
              key={i}
              className="ab__tile"
              style={{ left: `${t.l}%`, top: `${t.t}%`, width: `${t.w}%`, height: `${t.h}%` }}
            >
              <div className="ab__tile-in">
                <img src={t.src} alt="" loading="lazy" />
              </div>
            </div>
          ))}
        </div>

        <div className="ab__text">
          <div className="ab__grid">
            <p className="label">{about.eyebrow}</p>
            <div>
              <h2 className="ab__statement" aria-label={WORDS.join(" ")}>
                <span className="ab__slot" aria-hidden />
                {WORDS.map((w, i) => (
                  <span key={i} className="ab__m" aria-hidden>
                    <span className="ab__w">{w}</span>
                  </span>
                ))}
              </h2>
              <i className="ab__rule" aria-hidden />
              <p className="ab__copy">{about.lead}</p>
            </div>
          </div>
        </div>

        <div ref={box} className="ab__box" data-header="dark">
          {SLIDES.map((src, i) => (
            <img key={src} className="ab__slide" src={src} alt={i === 0 ? "An interior by Design 9 Studio" : ""} />
          ))}
          <div className="ab__arrows">
            <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>
              <Arrow dir="left" />
            </button>
            <button type="button" aria-label="Next photo" onClick={() => step(1)}>
              <Arrow />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/** The rest of About, in the normal flow: figures and the two paragraphs. */
export function AboutMore() {
  return (
    <section className="about-more">
      <ul className="about__stats">
        {about.stats.map((s) => (
          <li key={s.label} data-reveal="fade">
            <span className="about__num">
              <b data-count={s.value}>{s.value}</b>
              {s.suffix}
            </span>
            <span className="label">{s.label}</span>
          </li>
        ))}
      </ul>
      <div className="about__body">
        <h3 className="about__title" data-reveal="lines">
          {about.title}
        </h3>
        <div className="about__cols">
          {about.body.map((p, i) => (
            <p key={i} data-reveal="fade">
              {p}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
