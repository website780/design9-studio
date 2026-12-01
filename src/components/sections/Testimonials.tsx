"use client";
import { useEffect, useState } from "react";
import Arrow from "../Arrow";
import { testimonials } from "@/lib/content";

const items = testimonials.items;
const SLIDE_MS = 8000;

/** Client words in serif, one at a time, with round arrows and a counter. */
export default function Testimonials() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => setI((v) => (v + 1) % items.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [i, paused]);

  const step = (d: number) => setI((v) => (v + d + items.length) % items.length);

  return (
    <section className="voices" aria-roledescription="carousel" aria-label={testimonials.eyebrow}>
      <div className="voices__side">
        <p className="label">{testimonials.eyebrow}</p>
        <h2 className="voices__title" data-reveal="lines">
          {testimonials.title}
        </h2>
        <div className="voices__ctrl">
          <button type="button" className="circle" aria-label="Previous testimonial" onClick={() => step(-1)}>
            <Arrow dir="left" />
          </button>
          <button type="button" className="circle" aria-label="Next testimonial" onClick={() => step(1)}>
            <Arrow />
          </button>
          <p className="label">
            <b>{String(i + 1).padStart(2, "0")}</b> / {String(items.length).padStart(2, "0")}
          </p>
        </div>
      </div>

      <div className="voices__main" onPointerEnter={() => setPaused(true)} onPointerLeave={() => setPaused(false)} aria-live="polite">
        {items.map((t, k) => (
          <figure
            key={t.name}
            className={`voice${k === i ? " is-on" : ""}`}
            aria-hidden={k !== i}
          >
            <blockquote>“{t.quote}”</blockquote>
            <figcaption>
              <i aria-hidden />
              {t.name}
            </figcaption>
          </figure>
        ))}
        <i className="voices__timer" key={`${i}-${paused}`} style={{ animationPlayState: paused ? "paused" : "running" }} aria-hidden />
      </div>
    </section>
  );
}
