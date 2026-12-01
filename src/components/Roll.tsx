"use client";
import { gsap } from "@/lib/gsap";

/**
 * A word set twice, one copy stacked under the other in a one-line window. On hover the letters
 * roll up one after another and the copy rolls in behind them (the reference's menu hover).
 * Use inside a link: <a onMouseEnter={rollIn} onMouseLeave={rollOut}><Roll text="About" /></a>
 */
export default function Roll({ text }: { text: string }) {
  const chars = [...text];
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="roll" aria-hidden>
        {[0, 1].map((k) => (
          <span key={k} className="roll__line">
            {chars.map((c, i) => (
              <span key={i} className="roll__ch">
                {c === " " ? " " : c}
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}

// Both lines move by the same amount: the first rolls out of the window, the second (which sits
// one line below) rolls into it. Animating only yPercent from 0 keeps gsap's transform record clean.
const lines = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>(".roll__line")].map((l) => [...l.children]);

export function rollIn(e: React.MouseEvent<HTMLElement>) {
  lines(e.currentTarget).forEach((chars) =>
    gsap.to(chars, { yPercent: -110, duration: 0.4, stagger: 0.02, ease: "power3.out", overwrite: "auto" })
  );
}

export function rollOut(e: React.MouseEvent<HTMLElement>) {
  lines(e.currentTarget).forEach((chars) =>
    gsap.to(chars, { yPercent: 0, duration: 0.35, stagger: 0.015, ease: "power3.out", overwrite: "auto" })
  );
}
