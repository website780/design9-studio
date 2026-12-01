"use client";
import { useRef, useState } from "react";
import { services } from "@/lib/content";
import { gsap, ScrollTrigger, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { addScrollGate, getLenis } from "@/lib/lenis";

const items = services.items;
const N = items.length;
const STEP = 1.1; // seconds per card change (the reference's pace)

/** break a title into short lines for the masked rise */
const lines = (title: string) =>
  title.split(" ").reduce<string[]>((out, w) => {
    const last = out[out.length - 1];
    if (last && `${last} ${w}`.length <= 14) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
    return out;
  }, []);

/**
 * Services as split cards on one pinned screen. One rounded photo box slides across to the other
 * half for each service, its photograph wiping down to the next one, while the next service's
 * text card rises into the half the photo has just left.
 *
 * Timing follows the reference: each change takes 1.1 s, the box sliding across in 0.9 s, the
 * photo wiping in 0.8 s, the title lines rising at 0.5 s and the number and copy at 0.65 s.
 * Changes play at that speed one after another, so quick scrolls queue up instead of rushing.
 *
 * On a mouse wheel or trackpad, one scroll moves exactly one card: the scroll is taken over and
 * glided to the next card's position, and the rest of the same flick is ignored. Touch scrolling
 * stays native.
 */
export default function Services() {
  const pin = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useIsoLayoutEffect(() => {
    const el = pin.current!;
    const ctx = gsap.context(() => {
      const box = el.querySelector<HTMLElement>(".svc-photo")!;
      const stage = el.querySelector<HTMLElement>(".svc__stage")!;
      // how far the photo travels to reach the other half (it stays put on phones)
      const shift = () => {
        if (window.innerWidth < 900) return 0;
        const gap = parseFloat(getComputedStyle(stage).getPropertyValue("--gap")) || 12;
        return -(box.offsetWidth + gap);
      };
      // where a waiting text card sits: just below its slot (on phones, below the photo too)
      const below = () => (window.innerWidth < 900 ? 220 : 105);
      const its = gsap.utils.toArray<HTMLElement>(".svc-photo__item");
      const imgs = gsap.utils.toArray<HTMLElement>(".svc-photo__item img");
      const texts = gsap.utils.toArray<HTMLElement>(".svc-text");

      const spans = texts.map((t) => gsap.utils.toArray<HTMLElement>(t.querySelectorAll(".ln > span")));
      const feet = texts.map((t) => gsap.utils.toArray<HTMLElement>(t.querySelectorAll(".svc-text__count, .svc-text__copy")));
      const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
      const io3 = gsap.parseEase("power3.inOut");
      const out3 = gsap.parseEase("power3.out");
      const out2 = gsap.parseEase("power2.out");
      const in2 = gsap.parseEase("power2.in");
      // eased progress of a piece that starts `at` seconds into a change and lasts `dur` seconds
      const part = (u: number, at: number, dur: number, ease: (p: number) => number) => ease(clamp01((u - at) / dur));

      // Every piece is placed straight from one number, the animation clock (0 = first card,
      // STEP = second, …), so any jump forwards or backwards always shows exactly the right cards.
      // Positions are written straight onto each element (not through gsap.set): gsap keeps its own
      // record of an element's transform, and when the section is set up twice in a row (a page
      // change, React's double mount in development) that record could add the offset a second
      // time and push every photo and card out of view.
      const put = (el: HTMLElement, transform: string, opacity?: number) => {
        el.style.transform = transform;
        if (opacity !== undefined) el.style.opacity = String(opacity);
      };
      const ty = (pct: number) => `translate3d(0, ${pct.toFixed(3)}%, 0)`;
      const state = { t: 0 };
      const render = () => {
        const T = state.t;
        const dx = shift();
        const low = below();
        // the photo box slides to the other half over the first 0.9 s of each change
        const s = Math.min(N - 2, Math.max(0, Math.floor(T / STEP)));
        const pos = (k: number) => (k % 2 ? dx : 0);
        put(box, `translate3d(${(pos(s) + (pos(s + 1) - pos(s)) * part(T - s * STEP, 0, 0.9, io3)).toFixed(2)}px, 0, 0)`);
        for (let k = 0; k < N; k++) {
          const uIn = T - (k - 1) * STEP; // time since card k started arriving
          const uOut = T - k * STEP; // time since card k started making way for the next
          // photo k wipes down into the box, then on down and out as the next one follows
          const inP = k === 0 ? 1 : part(uIn, 0.05, 0.8, io3);
          const outP = k === N - 1 ? 0 : part(uOut, 0.05, 0.8, io3);
          put(its[k], ty(-100 + 100 * inP + 100 * outP));
          // the arriving photo settles from a zoom quickly; the leaving one zooms away
          const zIn = k === 0 ? 1 : part(uIn, 0.05, 0.9, out2);
          const zOut = k === N - 1 ? 0 : part(uOut, 0.05, 0.8, in2);
          put(imgs[k], `${ty(15 * (1 - zIn) - 15 * zOut)} scale(${(1 + 0.35 * (1 - zIn) + 0.35 * zOut).toFixed(4)})`);
          if (k === 0) continue;
          // text card k rises into the half the photo has left, then its title lines, then the
          // number and copy
          put(texts[k], ty(low * (1 - part(uIn, 0, 0.9, io3))));
          spans[k].forEach((sp, j) => {
            const p = part(uIn, 0.5 + 0.06 * j, 0.5, out3);
            put(sp, ty(110 * (1 - p)), p);
          });
          feet[k].forEach((f, j) => {
            const p = part(uIn, 0.65 + 0.08 * j, 0.4, out3);
            put(f, `translate3d(0, ${(16 * (1 - p)).toFixed(2)}px, 0)`, p);
          });
        }
      };
      render();

      let cur = 0;
      let steppingUntil = 0; // while a wheel step glides the page, ignore the in-between positions
      const go = (i: number) => {
        if (i === cur) return;
        cur = i;
        setActive(i);
        const to = i * STEP;
        gsap.killTweensOf(state);
        if (prefersReducedMotion()) {
          state.t = to;
          render();
          return;
        }
        // real-time playback to the card, like the reference: 1.1 s per change, several in a row
        // play one after another
        gsap.to(state, { t: to, duration: Math.abs(to - state.t), ease: "none", onUpdate: render });
      };

      // the photos are hidden inside the box until their card arrives, so the browser's lazy loading
      // would only fetch each one as it appears (an empty box on a slow connection): start all six
      // once the section is within about a screen and a half
      ScrollTrigger.create({
        trigger: el,
        start: "top bottom+=150%",
        once: true,
        onEnter: () => imgs.forEach((img) => ((img as HTMLImageElement).loading = "eager")),
      });

      // each card owns one screen-height of scroll; the nearest card is the active one
      const trig = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (s) => {
          if (performance.now() > steppingUntil) go(Math.round(s.progress * (N - 1)));
        },
        onRefresh: render, // sizes changed: re-place everything for the new layout
      });
      // one wheel / trackpad scroll = one card
      const GLIDE_MS = 700;
      let lastEvent = 0;
      let lastMag = 0;
      let lastStep = -1e9;
      let settle = 0;
      let aim = 0; // where the current glide is heading (Lenis doesn't report it for scripted glides)
      let glideEnd = 0;
      const removeGate = addScrollGate(({ deltaY, event }) => {
        if (!event.type.includes("wheel") || !deltaY) return true;
        const l = getLenis();
        if (!l) return true;
        const now = performance.now();
        const mag = Math.abs(deltaY);
        // a new scroll: after a pause, or a fresh push in the middle of a trackpad's glide
        const fresh = now - lastEvent > 180 || mag > lastMag * 1.6 + 8;
        lastEvent = now;
        lastMag = mag;
        // a wheel kept spinning moves on one card per change
        const again = now - lastStep > STEP * 1000 && mag >= 80;
        const top = el.getBoundingClientRect().top + window.scrollY;
        const len = el.offsetHeight - window.innerHeight;
        const step = len / (N - 1);
        const y = now < glideEnd || l.isLocked ? aim : l.targetScroll; // mid-glide: where it's heading
        const dir = Math.sign(deltaY);
        const catchZone = window.innerHeight * 0.35;
        if (y < top - catchZone || y > top + len + catchZone) return true;
        let target: number;
        if (y < top - 1) {
          if (dir < 0) return true;
          target = 0; // arriving from above: settle on the first card
        } else if (y > top + len + 1) {
          if (dir > 0) return true;
          target = N - 1; // arriving from below: settle on the last card
        } else {
          const at = Math.round((y - top) / step);
          target = at + dir;
          if (target < 0 || target > N - 1) {
            // leaving the section: scroll on as normal, but not with the tail of the flick that
            // has just brought the last (or first) card in
            if (fresh || again || now - lastStep > STEP * 1000) return true;
            if (event.cancelable) event.preventDefault();
            return false;
          }
        }
        if (event.cancelable) event.preventDefault();
        // the rest of one flick (trackpad momentum) does not move another card
        if (!fresh && !again) return false;
        lastStep = now;
        go(target);
        steppingUntil = now + GLIDE_MS + 120;
        // once the glide is over, line the card up with wherever the page actually is
        clearTimeout(settle);
        settle = window.setTimeout(() => go(Math.round(trig.progress * (N - 1))), GLIDE_MS + 160);
        aim = top + target * step;
        glideEnd = now + GLIDE_MS;
        l.scrollTo(aim, {
          duration: GLIDE_MS / 1000,
          easing: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
          lock: true,
          force: true,
        });
        return false;
      });
      return () => {
        removeGate();
        clearTimeout(settle);
        gsap.killTweensOf(state);
      };
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="services" className="svc">
      <div ref={pin} className="svc__pin" style={{ height: `${N * 100}svh` }}>
        <div className="svc__stage">
          {items.map((s, i) => (
            <article
              key={s.title}
              className={`svc-text ${i % 2 ? "is-right is-white" : "is-left is-dark"}`}
              style={{ zIndex: i + 1 }}
              aria-hidden={i !== active}
            >
              <div>
                <p className="label">{services.eyebrow}</p>
                <h3 className="svc-text__title">
                  {lines(s.title).map((l, k) => (
                    <span key={k} className="ln">
                      <span>{l}</span>
                    </span>
                  ))}
                </h3>
              </div>
              <div className="svc-text__foot">
                <p className="svc-text__count" aria-hidden>
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span>{String(N).padStart(2, "0")}</span>
                </p>
                <div className="svc-text__copy">
                  {s.body.map((p, k) => (
                    <p key={k}>{p}</p>
                  ))}
                </div>
              </div>
            </article>
          ))}

          <div className="svc-photo" aria-hidden>
            {items.map((s) => (
              <div key={s.title} className="svc-photo__item">
                <img src={s.image} alt="" loading="lazy" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
