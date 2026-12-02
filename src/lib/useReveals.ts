"use client";
import { useEffect } from "react";
import { gsap, ScrollTrigger, SplitText, prefersReducedMotion } from "./gsap";

/**
 * Declarative scroll effects, wired once the loader has finished (and again on every new page):
 *   data-grow-host       → a statement with inline photos (<Grow/>): each photo starts large beside
 *                          the words and shrinks into the line as the words arrive (scrubbed)
 *   data-reveal="lines"  → masked line-by-line rise
 *   data-reveal="fade"   → soft rise + fade
 *   data-rule            → a hairline that draws itself across
 *   data-count="200"     → counts up once
 *   data-media           → image unveils from the bottom, then drifts (parallax)
 */
export function useReveals(ready: boolean, page = "") {
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      // headings with a small photo in the line: the words rise out of masks, the photo opens
      document.querySelectorAll<HTMLElement>("[data-grow-host]").forEach((host) => {
        SplitText.create(host, {
          type: "words",
          mask: "words",
          wordsClass: "sw", // its mask is .sw-mask (see globals.css: room for descenders)
          autoSplit: true,
          onSplit(self) {
            const tl = gsap.timeline({ scrollTrigger: { trigger: host, start: "top 85%", once: true } });
            tl.from(self.words, { yPercent: 110, duration: 1.2, ease: "expo.out", stagger: 0.035 }, 0);
            host.querySelectorAll<HTMLElement>(".grow__img").forEach((img) => {
              tl.fromTo(
                img,
                { clipPath: "inset(0% 100% 0% 0% round 5px)" },
                { clipPath: "inset(0% 0% 0% 0% round 5px)", duration: 1.4, ease: "expo.inOut" },
                0.1
              );
              tl.fromTo(img.querySelector("img"), { scale: 1.4 }, { scale: 1, duration: 1.8, ease: "expo.out" }, 0.1);
            });
            return tl;
          },
        });
      });

      document.querySelectorAll<HTMLElement>('[data-reveal="lines"]').forEach((el) => {
        SplitText.create(el, {
          type: "lines",
          mask: "lines",
          linesClass: "sl",
          autoSplit: true,
          onSplit: (self) =>
            gsap.from(self.lines, {
              yPercent: 110,
              duration: 1.3,
              ease: "expo.out",
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }),
        });
      });

      document.querySelectorAll<HTMLElement>('[data-reveal="fade"]').forEach((el) => {
        gsap.from(el, {
          y: 28,
          opacity: 0,
          duration: 1.3,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        });
      });

      document.querySelectorAll<HTMLElement>("[data-rule]").forEach((el) => {
        gsap.fromTo(
          el,
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 92%", end: "top 50%", scrub: true } }
        );
      });

      document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
        const to = Number(el.dataset.count) || 0;
        const o = { v: 0 };
        gsap.to(o, {
          v: to,
          duration: 2,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 90%", once: true },
          onUpdate: () => (el.textContent = String(Math.round(o.v))),
        });
      });

      document.querySelectorAll<HTMLElement>("[data-media]").forEach((el) => {
        const img = el.querySelector("img");
        const st = { trigger: el, start: "top 90%", once: true };
        gsap.fromTo(
          el,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", scrollTrigger: st }
        );
        if (!img) return;
        gsap.fromTo(img, { scale: 1.3 }, { scale: 1.08, duration: 2.2, ease: "expo.out", scrollTrigger: st });
        if (el.dataset.media !== "static") {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            }
          );
        }
      });
    });
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [ready, page]);
}
