"use client";
import { useRef } from "react";
import { gsap, SplitText, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { go } from "@/lib/nav";
import { useStore } from "@/lib/store";

/**
 * The opening of every inside page: a breadcrumb, the page name in very large type (its letters
 * rise out of masks as the page appears), a line of intro, then a photograph that starts as a
 * rounded card inside the margins and grows to the full width as you scroll.
 */
export default function PageHero({
  label,
  title,
  intro,
  image,
  caption,
}: {
  label: string;
  title: string;
  intro: string;
  image: string;
  /** small words on the photograph, bottom left */
  caption?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const ready = useStore((s) => s.ready);

  useIsoLayoutEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const el = ref.current!;
    const ctx = gsap.context(() => {
      // played as the loader opens, or as the page rises in after a page change
      const delay = useStore.getState().page === "idle" ? 0.15 : 0.3;
      SplitText.create(".ph__title", {
        type: "chars",
        mask: "chars",
        charsClass: "sc",
        autoSplit: true,
        onSplit: (self) => gsap.from(self.chars, { yPercent: 115, duration: 1.4, ease: "expo.out", stagger: 0.03, delay }),
      });
      gsap.from(".ph__intro, .ph__crumb", { y: 24, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, delay: delay + 0.25 });

      // driven by the scroll from the very top of the page, so at the top everything is at rest:
      // the photo grows from a rounded card to the full width by the time it reaches the top, and
      // the words lift and soften as it comes up
      // the page margin as the browser has resolved it (24px on phones … 40px on wide screens)
      const pad = () => parseFloat(getComputedStyle(el.querySelector(".ph__top")!).paddingLeft) || 40;
      const media = el.querySelector<HTMLElement>(".ph__media")!;
      const toMedia = () => `+=${Math.max(1, media.offsetTop)}`;
      gsap.fromTo(
        ".ph__frame",
        { clipPath: () => `inset(0px ${pad()}px 0px ${pad()}px round 28px)` },
        {
          clipPath: "inset(0px 0px 0px 0px round 0px)",
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: toMedia, scrub: true, invalidateOnRefresh: true },
        }
      );
      gsap.fromTo(
        ".ph__img",
        { scale: 1.22, yPercent: -5 },
        { scale: 1, yPercent: 5, ease: "none", scrollTrigger: { trigger: ".ph__media", start: "top bottom", end: "bottom top", scrub: true } }
      );
      gsap.fromTo(
        ".ph__top",
        { yPercent: 0, opacity: 1 },
        {
          yPercent: -12,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top top", end: toMedia, scrub: true, invalidateOnRefresh: true },
        }
      );
    }, el);
    return () => ctx.revert();
  }, [ready]);

  return (
    <section ref={ref} className="ph">
      <div className="ph__top">
        <p className="ph__crumb label">
          <a href="/" onClick={(e) => go(e, "/")}>
            Home
          </a>
          <i aria-hidden>/</i>
          <span>{label}</span>
        </p>
        <h1 className="ph__title">{title}</h1>
        <div className="ph__row">
          <p className="ph__intro">{intro}</p>
        </div>
      </div>
      <div className="ph__media" data-header="dark">
        <div className="ph__frame">
          <img className="ph__img" src={image} alt="" />
          <i className="ph__shade" aria-hidden />
          {caption && <p className="ph__cap label">{caption}</p>}
        </div>
      </div>
    </section>
  );
}
