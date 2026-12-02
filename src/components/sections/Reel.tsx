"use client";
import { useRef, useState } from "react";
import Hud from "../Hud";
import { hero, photos, story, structure } from "@/lib/content";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { createSlides } from "@/lib/three/slides";
import { createStructure, STRUCTURE_STAGES } from "@/lib/three/structure";
import { clamp, range, useScene } from "@/lib/useScene";

// the story photo banners and their lines
const PHOTOS = photos.story;
const SCENES = [
  { title: hero.taglines[1], body: "We take pride in thoughtful details, clean lines, warm materials, and timeless design." },
  { title: hero.taglines[2], body: story.body[2].split(". ")[1] + "." },
  { title: ["Design isn’t just", "what we do."], body: "It’s how we help people live better." },
];

// how the scroll is shared out (0 → 1 over the section)
const GROW = 0.06; // the card opens to the full screen
const STORY_A = 0.075; // banners
const STORY_B = 0.3;
const FADE_A = 0.3; // banners → model
const FADE_B = 0.345;
const STRUCT_A = 0.345; // structure stages

/**
 * A marquee with a small card in its middle. Scrolling, the card opens to the full screen and
 * becomes the story photo banners (dissolving into each other with the taglines), which then
 * fade into the 3D structure — a house taken apart one element at a time. Drag to rotate it.
 */
export default function Reel() {
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const slidesView = useRef<HTMLDivElement>(null);
  const structView = useRef<HTMLDivElement>(null);
  const structLayer = useRef<HTMLDivElement>(null);
  const yaw = useRef(0);
  const [scene, setScene] = useState(0);
  const [step, setStep] = useState(0);

  const progress = (p: number) => {
    const st = stage.current;
    if (!st) return;
    const sp = range(p, STORY_A, STORY_B);
    const tp = range(p, STRUCT_A, 1);
    st.style.setProperty("--ps", sp.toFixed(4));
    st.style.setProperty("--pt", tp.toFixed(4));
    st.style.setProperty("--fade", range(p, FADE_A, FADE_B).toFixed(4));
    st.style.setProperty("--son", range(p, GROW * 0.8, STORY_A).toFixed(4));
    // the model's sky turns to blueprint blue after the first (solid) view
    st.style.setProperty("--xray", clamp(tp * STRUCTURE_STAGES - 0.8, 0, 1).toFixed(3));
    st.dataset.header = p > GROW * 0.6 ? "dark" : "light";
    const i = Math.min(SCENES.length - 1, Math.round(sp * (SCENES.length - 1)));
    setScene((a) => (a === i ? a : i));
    const k = Math.min(STRUCTURE_STAGES - 1, Math.floor(tp * STRUCTURE_STAGES));
    setStep((a) => (a === k ? a : k));
    if (structLayer.current) structLayer.current.style.pointerEvents = p > FADE_B ? "auto" : "none";
  };

  useScene(
    sec,
    slidesView,
    async (canvas) => {
      const s = await createSlides(canvas, PHOTOS);
      return {
        resize: s.resize,
        dispose: s.dispose,
        render: (f) => {
          if (f.p > FADE_B + 0.01) return; // hidden under the model
          s.setDim(range(f.p, GROW * 0.7, STORY_A));
          s.render({ ...f, p: range(f.p, STORY_A, STORY_B) });
        },
      };
    },
    progress
  );

  useScene(sec, structView, (canvas) => {
    const s = createStructure(canvas, { getYaw: () => yaw.current });
    return {
      resize: s.resize,
      dispose: s.dispose,
      render: (f) => {
        if (f.p < FADE_A - 0.01) return;
        s.render({ ...f, p: range(f.p, STRUCT_A, 1) });
      },
    };
  });

  useIsoLayoutEffect(() => {
    const el = sec.current!;
    const c = card.current!;
    const small = () => ({
      width: Math.min(window.innerWidth * 0.7, 288),
      height: window.innerHeight * 0.28,
    });
    if (prefersReducedMotion()) {
      gsap.set(c, { width: "100%", height: "100%", borderRadius: 0 });
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true, invalidateOnRefresh: true },
      });
      tl.fromTo(
        c,
        { width: () => small().width, height: () => small().height, borderRadius: 18 },
        { width: () => window.innerWidth, height: () => window.innerHeight, borderRadius: 0, duration: GROW, ease: "power2.in" },
        0
      )
        // the photo starts as a miniature of the whole frame and grows with the card
        // (scaled to cover the card, so a narrow screen shows no dark bands beside the photo)
        .fromTo(
          ".reel__gl",
          { scale: () => Math.max(small().width / window.innerWidth, small().height / window.innerHeight) },
          { scale: 1, duration: GROW, ease: "power2.in" },
          0
        )
        .fromTo(".reel__marquee", { opacity: 1 }, { opacity: 0, duration: GROW * 0.6 }, GROW * 0.4)
        .fromTo(".reel__prompt", { opacity: 1 }, { opacity: 0, duration: GROW * 0.3 }, 0)
        .fromTo(".reel__track", { xPercent: 0 }, { xPercent: -30, duration: 1 }, 0);

      // pull the model round by dragging
      const layer = structLayer.current!;
      let down = false;
      let lastX = 0;
      const pd = (e: PointerEvent) => {
        down = true;
        lastX = e.clientX;
        layer.setPointerCapture(e.pointerId);
        layer.classList.add("is-drag");
      };
      const pm = (e: PointerEvent) => {
        if (!down) return;
        yaw.current = clamp(yaw.current - (e.clientX - lastX) * 0.006, -1.4, 1.4);
        lastX = e.clientX;
      };
      const pu = () => {
        down = false;
        layer.classList.remove("is-drag");
      };
      layer.addEventListener("pointerdown", pd);
      layer.addEventListener("pointermove", pm);
      layer.addEventListener("pointerup", pu);
      layer.addEventListener("pointercancel", pu);
      return () => {
        layer.removeEventListener("pointerdown", pd);
        layer.removeEventListener("pointermove", pm);
        layer.removeEventListener("pointerup", pu);
        layer.removeEventListener("pointercancel", pu);
      };
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sec} className="reel" aria-label={structure.eyebrow}>
      <div ref={stage} className="reel__stage" data-header="light">
        <div className="reel__marquee" aria-hidden>
          <div className="reel__track">
            {Array.from({ length: 6 }, (_, i) => (
              <span key={i}>
                {structure.marquee}
                <i />
              </span>
            ))}
          </div>
        </div>

        <div ref={card} className="reel__card">
          <div ref={slidesView} className="reel__gl" aria-hidden />
        </div>
        <p className="reel__prompt" aria-hidden>
          Scroll to enter
        </p>

        <div className="reel__hud reel__hud--story">
          <Hud items={SCENES} active={scene} tone="dark" progressVar="--ps" />
        </div>

        <div ref={structLayer} className="reel__struct">
          <div ref={structView} className="reel__gl3" aria-hidden />
          <p className="reel__drag" aria-hidden>
            <i />
            Drag to rotate
          </p>
          <div className="reel__hud reel__hud--struct">
            <Hud label={structure.eyebrow} items={structure.stages} active={step} tone="dark" progressVar="--pt" caps />
          </div>
        </div>
      </div>
    </section>
  );
}
