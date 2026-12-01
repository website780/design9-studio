"use client";
import { useEffect, useRef } from "react";
import { go } from "@/lib/nav";
import { about, hero } from "@/lib/content";
import { gsap, ScrollTrigger, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { useStore } from "@/lib/store";

// "Each project is a dialogue—between you and design that lasts." on two lines
const [note1, note2] = hero.intro.split(". ")[1].split("—");

/**
 * Full-bleed photograph, the tagline in serif, two links, a row of facts across the middle and
 * a line of copy at the bottom. The hero stays pinned while the next section, with a soft
 * cloudy edge, slides up over it.
 */
export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const ready = useStore((s) => s.ready);

  // as the next section slides over, the photo eases in and the words drift up and fade
  useIsoLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const next = el.nextElementSibling as HTMLElement | null;
      if (!next) return;
      gsap.to(".hero__photo", {
        scale: 1.12,
        ease: "none",
        scrollTrigger: { trigger: next, start: "top bottom", end: "top 75%", scrub: true },
      });
      // once the fog covers the top of the screen the header turns dark, as in the reference
      ScrollTrigger.create({
        trigger: next,
        start: "top 45%",
        onEnter: () => (el.dataset.header = "light"),
        onLeaveBack: () => (el.dataset.header = "dark"),
      });
      gsap.to(".hero__content", {
        y: -80,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: next, start: "top bottom", end: "top 83%", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from(".hero__media", { scale: 1.12, duration: 2.6, ease: "expo.out" });
      gsap.from(".hero__title .ln > span", { yPercent: 110, duration: 1.5, ease: "expo.out", stagger: 0.1, delay: 0.25 });
      gsap.from(".hero__links a, .hero__meta li, .hero__note span", {
        y: 18,
        opacity: 0,
        duration: 1.3,
        ease: "expo.out",
        stagger: 0.05,
        delay: 0.55,
      });
    }, ref);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section id="top" ref={ref} className="hero" data-header="dark">
      <div className="hero__stage">
        <div className="hero__media">
          <img className="hero__photo" src={hero.photos[0]} alt="An interior by Design 9 Studio" fetchPriority="high" />
        </div>
        <div className="hero__shade" aria-hidden />

        <div className="hero__content">
        <div className="hero__top">
          <h1 className="hero__title">
            {hero.taglines[0].map((l, i) => (
              <span key={i} className="ln">
                <span>{i === 1 ? `${l}.` : l}</span>
              </span>
            ))}
          </h1>
          <div className="hero__links">
            <a href="#projects" onClick={(e) => go(e, "#projects")}>
              <span>Explore Projects</span>
              <i aria-hidden>→</i>
            </a>
            <a href="#process" onClick={(e) => go(e, "#process")}>
              <span>Our Process</span>
              <i aria-hidden>→</i>
            </a>
          </div>
        </div>

        <ul className="hero__meta">
          <li>Interior Design Studio</li>
          <li>Ghatkopar, Mumbai</li>
          <li>
            {about.stats[2].value}
            {about.stats[2].suffix} {about.stats[2].label}
          </li>
          <li>
            <a href="#about" onClick={(e) => go(e, "#about")}>
              Explore
            </a>
          </li>
        </ul>

        <p className="hero__note">
          <span>{note1}—</span> <span>{note2}</span>
        </p>
        </div>

      </div>
    </section>
  );
}
