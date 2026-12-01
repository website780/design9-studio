"use client";
import { useEffect, useState } from "react";
import { brand, hero } from "@/lib/content";
import { useStore } from "@/lib/store";

/**
 * A dark screen split along one hairline: the logo on the left, a counter on the right and a
 * progress line under them. When everything is in, the two halves part to reveal the hero.
 * Shown once per visit: later page loads in the same browser session skip it (see layout.tsx).
 */
export const SEEN_KEY = "d9-seen";
export default function Loader() {
  const ready = useStore((s) => s.ready);
  const [n, setN] = useState(0);

  useEffect(() => {
    try {
      if (sessionStorage.getItem(SEEN_KEY)) {
        useStore.getState().set({ ready: true });
        return;
      }
    } catch {}
    let assets = false;
    let raf = 0;
    let val = 0;
    let last = -1;
    let finishing = 0;
    const t0 = performance.now();

    const img = new Promise<void>((res) => {
      const i = new Image();
      i.onload = i.onerror = () => res();
      i.src = hero.photos[0];
    });
    Promise.all([document.fonts?.ready, img]).then(() => (assets = true));

    const tick = () => {
      const elapsed = (performance.now() - t0) / 1000;
      const done = (assets && elapsed > 1.4) || elapsed > 6;
      const target = done ? 1 : Math.min(0.86, elapsed / 2.2);
      val += (target - val) * (done ? 0.09 : 0.05);
      const pct = Math.min(100, Math.round(val * 100));
      if (pct !== last) {
        last = pct;
        setN(pct);
      }
      if (done && val > 0.996) {
        setN(100);
        try {
          sessionStorage.setItem(SEEN_KEY, "1");
        } catch {}
        finishing = window.setTimeout(() => useStore.getState().set({ ready: true }), 350);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(finishing);
    };
  }, []);

  return (
    <div className={`loader${ready ? " is-done" : ""}`} aria-hidden>
      <div className="loader__half loader__half--top" />
      <div className="loader__half loader__half--bot" />
      <div className="loader__row">
        <img className="loader__logo" src={brand.logo} alt="" />
        <span className="loader__count">{String(n).padStart(2, "0")}</span>
        <i className="loader__bar">
          <i style={{ transform: `scaleX(${n / 100})` }} />
        </i>
      </div>
    </div>
  );
}
