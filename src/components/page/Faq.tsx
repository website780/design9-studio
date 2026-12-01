"use client";
import { useState } from "react";
import { faq } from "@/lib/content";

/** Frequently asked questions, one open at a time. */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="faq">
      <p className="label">FAQs</p>
      <div>
        <h2 className="faq__title" data-reveal="lines">
          Questions we’re often asked
        </h2>
        <ul className="faq__list">
          {faq.map((f, i) => (
            <li key={f.q} className={`faq__item${open === i ? " is-open" : ""}`}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                <span>
                  <em>{String(i + 1).padStart(2, "0")}</em>
                  {f.q}
                </span>
                <i aria-hidden />
              </button>
              <div className="faq__a">
                <div>
                  <p>{f.a}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
