"use client";
import { process } from "@/lib/content";
import { go } from "@/lib/nav";

/** The four steps of the work process in a row, each under a hairline that draws itself. */
export default function Steps() {
  return (
    <section className="steps">
      <div className="steps__head">
        <p className="label">{process.eyebrow}</p>
        <a href="/#process" className="pill" onClick={(e) => go(e, "/#process")}>
          <span>See it take shape in 3D</span>
          <i aria-hidden>→</i>
        </a>
      </div>
      <ol className="steps__list">
        {process.steps.map((s, i) => (
          <li key={s.title}>
            <i data-rule />
            <span className="steps__num">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="steps__title" data-reveal="lines">
              {s.title}
            </h3>
            <p data-reveal="fade">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
