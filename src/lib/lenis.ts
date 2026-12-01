"use client";
import type Lenis from "lenis";

let instance: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (instance = l);
export const getLenis = () => instance;

/**
 * Scroll gates see every wheel / touch movement before Lenis scrolls. A gate returns false to
 * take the movement over itself (e.g. to step one card per scroll), true to let it through.
 */
export type ScrollGate = (d: { deltaX: number; deltaY: number; event: WheelEvent | TouchEvent }) => boolean;
const gates = new Set<ScrollGate>();
export function addScrollGate(g: ScrollGate) {
  gates.add(g);
  return () => {
    gates.delete(g);
  };
}
export function runScrollGates(d: Parameters<ScrollGate>[0]) {
  for (const g of gates) if (g(d) === false) return false;
  return true;
}

export function scrollToTarget(target: string | number | HTMLElement, offset = 0) {
  const l = instance;
  if (l) {
    l.scrollTo(target as never, { offset, duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
  else {
    const el = typeof target === "string" ? document.querySelector(target) : target;
    el?.scrollIntoView({ behavior: "smooth" });
  }
}
