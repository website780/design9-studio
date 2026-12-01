"use client";
import { useEffect, useRef, type RefObject } from "react";
import { gsap, ScrollTrigger } from "./gsap";

export type FrameState = {
  /** 0 → 1 while the section's sticky stage is pinned */
  p: number;
  /** smoothed pointer, -1 → 1 */
  mx: number;
  my: number;
  t: number;
};

export type Scene = {
  resize: (w: number, h: number) => void;
  render: (s: FrameState) => void;
  dispose: () => void;
};

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

/**
 * Runs a WebGL scene for a tall section with a sticky stage.
 * A fresh canvas is created inside `view` on every mount (so a remount never inherits a
 * disposed WebGL context), and the scene only renders while the section is on screen.
 */
export function useScene(
  section: RefObject<HTMLElement | null>,
  view: RefObject<HTMLElement | null>,
  create: (canvas: HTMLCanvasElement) => Promise<Scene> | Scene,
  onProgress?: (p: number) => void
) {
  const cb = useRef(onProgress);
  cb.current = onProgress;

  useEffect(() => {
    const sec = section.current!;
    const box = view.current!;
    const cv = document.createElement("canvas");
    cv.setAttribute("aria-hidden", "true");
    cv.style.cssText = "display:block;width:100%;height:100%";
    box.appendChild(cv);
    let scene: Scene | null = null;
    let disposed = false;
    let p = 0;
    let visible = false;
    let mx = 0;
    let my = 0;
    let tmx = 0;
    let tmy = 0;
    let t = 0;

    const prog = ScrollTrigger.create({
      trigger: sec,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => {
        p = s.progress;
        cb.current?.(p);
      },
      onRefresh: (s) => {
        p = s.progress;
        cb.current?.(p);
      },
    });
    const vis = ScrollTrigger.create({
      trigger: sec,
      start: "top bottom",
      end: "bottom top",
      onToggle: (s) => (visible = s.isActive),
    });
    visible = vis.isActive;
    cb.current?.(p);

    // layout size, not the on-screen box: a scene inside a scaled card still renders full-size
    const size = () => scene?.resize(Math.max(1, box.clientWidth), Math.max(1, box.clientHeight));
    const ro = new ResizeObserver(size);
    ro.observe(box);

    const move = (e: PointerEvent) => {
      tmx = (e.clientX / window.innerWidth) * 2 - 1;
      tmy = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener("pointermove", move, { passive: true });

    const tick = (_: number, dt: number) => {
      if (!scene || !visible) return;
      t += Math.min(dt, 50) / 1000;
      mx += (tmx - mx) * 0.05;
      my += (tmy - my) * 0.05;
      scene.render({ p, mx, my, t });
    };

    Promise.resolve(create(cv))
      .then((s) => {
        if (disposed) return s.dispose();
        scene = s;
        size();
        scene.render({ p, mx, my, t });
      })
      .catch((err) => console.error("[scene]", err));
    gsap.ticker.add(tick);

    return () => {
      disposed = true;
      gsap.ticker.remove(tick);
      prog.kill();
      vis.kill();
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      scene?.dispose();
      cv.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}

/** The sans font family as the browser knows it (next/font gives it a hashed name). */
export function sansFamily() {
  return getComputedStyle(document.documentElement).getPropertyValue("--font-sans").trim() || "sans-serif";
}
