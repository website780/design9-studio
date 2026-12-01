"use client";
import { useRef } from "react";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

type Shot = { src: string; title: string; tag: string };

/**
 * A pinned strip of photographs that slides sideways while you scroll down, each picture drifting
 * inside its frame, with a line of words held on the left and a progress line underneath.
 */
export default function FilmStrip({ label, title, shots }: { label: string; title: string; shots: Shot[] }) {
  const ref = useRef<HTMLElement>(null);

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const track = el.querySelector<HTMLElement>(".strip__track")!;
      const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
      const st = { trigger: el, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true };
      gsap.fromTo(track, { x: 0 }, { x: () => -dist(), ease: "none", scrollTrigger: st });
      gsap.fromTo(".strip__item img", { xPercent: -8 }, { xPercent: 8, ease: "none", scrollTrigger: st });
      gsap.fromTo(".strip__bar i", { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: st });
      gsap.from(".strip__item", {
        yPercent: 18,
        opacity: 0,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 70%", once: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={ref} className="strip" style={{ height: `${Math.max(2, shots.length * 0.55) * 100}svh` }}>
      <div className="strip__stage">
        <div className="strip__track">
          <div className="strip__head">
            <p className="label">{label}</p>
            <h2 className="strip__title" data-reveal="lines">
              {title}
            </h2>
          </div>
          {shots.map((s, i) => (
            <figure key={s.src} className={`strip__item strip__item--${i % 3}`}>
              <div className="strip__pic">
                <img src={s.src} alt={s.title} loading="lazy" />
              </div>
              <figcaption className="label">
                <span>{String(i + 1).padStart(2, "0")}</span> {s.title} <span>{s.tag}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="strip__bar" aria-hidden>
          <i />
        </div>
      </div>
    </section>
  );
}
