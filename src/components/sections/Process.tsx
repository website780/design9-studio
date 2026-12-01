"use client";
import { useRef, useState } from "react";
import { process, story } from "@/lib/content";
import { scrollToTarget } from "@/lib/lenis";
import { createRoom } from "@/lib/three/room";
import { useScene } from "@/lib/useScene";

const steps = process.steps;
const N = steps.length;
// where each step's part of the model is complete (scroll progress), for jumping to a step
const DONE_AT = [0.2, 0.47, 0.7, 0.96];

/**
 * The work process on one pinned screen, side by side: the four steps on the left (the current
 * one opens to its text, a line under it fills as you scroll) and, on the right, a room that
 * builds itself in 3D step by step: plan → walls → materials → furnished and lit.
 */
export default function Process() {
  const sec = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useScene(
    sec,
    cv,
    (canvas) => createRoom(canvas, { bg: "#ede6d6", ink: "#2a2725", accent: "#b19777" }),
    (p) => {
      stage.current?.style.setProperty("--p", p.toFixed(4));
      const i = Math.min(N - 1, Math.floor(p * N));
      setActive((a) => (a === i ? a : i));
    }
  );

  const jump = (i: number) => {
    const el = sec.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToTarget(top + DONE_AT[i] * (el.offsetHeight - window.innerHeight));
  };

  const state = (i: number) => (i === active ? " is-on" : i < active ? " is-past" : "");

  return (
    <section id="process" ref={sec} className="proc" style={{ height: `${N * 65 + 100}svh` }}>
      <div ref={stage} className="proc__stage" style={{ "--n": N } as React.CSSProperties}>
        <div className="proc__side">
          <header className="proc__head">
            <p className="label">{process.eyebrow}</p>
            <p className="proc__lead">{story.body[0].split(". ")[2]}</p>
          </header>

          <ol className="proc__steps">
            {steps.map((s, i) => (
              <li key={s.title} className={`proc-step${state(i)}`} style={{ "--i": i } as React.CSSProperties}>
                <button type="button" className="proc-step__row" onClick={() => jump(i)} aria-current={i === active ? "step" : undefined}>
                  <span className="proc-step__num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="proc-step__title">{s.title}</h3>
                </button>
                <div className="proc-step__more" aria-hidden={i !== active}>
                  <div>
                    <p className="proc-step__body">{s.body}</p>
                  </div>
                </div>
                <i className="proc-step__bar" aria-hidden />
              </li>
            ))}
          </ol>
        </div>

        <div className="proc__card">
          <div ref={cv} className="proc__view" aria-hidden />

          <p className="proc__now" aria-hidden>
            <span>{String(active + 1).padStart(2, "0")}</span> / {String(N).padStart(2, "0")}
          </p>

        </div>
      </div>
    </section>
  );
}
