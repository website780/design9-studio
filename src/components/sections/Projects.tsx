"use client";
import { useEffect, useRef, useState } from "react";
import Arrow from "../Arrow";
import Grow from "../Grow";
import Tilt from "../Tilt";
import { projects, spaceOf, spaces } from "@/lib/content";
import { gsap, ScrollTrigger, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";
import { getLenis } from "@/lib/lenis";

const [lead, rest] = [projects.title.split(" ").slice(0, 2).join(" "), projects.title.split(" ").slice(2).join(" ")];

/**
 * Our projects: the title with a photo set in its line, then three columns
 * drifting at different speeds. Cards tilt toward the pointer and open in a lightbox.
 * On the projects page (mode "page") the title gives way to filters by kind of space.
 */
export default function Projects({ mode = "home" }: { mode?: "home" | "page" }) {
  const page = mode === "page";
  // the projects page shows 24 at a time (eight rows of three), the home page nine
  const STEP = page ? 24 : 9;
  const ref = useRef<HTMLElement>(null);
  const [space, setSpace] = useState("All");
  const [shown, setShown] = useState(STEP);
  const [open, setOpen] = useState<number | null>(null);
  const pool = page && space !== "All" ? projects.items.filter((p) => spaceOf(p.title) === space) : projects.items;
  const total = pool.length;
  const list = pool.slice(0, shown);
  // every card has the same proportion, so three columns of equal count end level
  const cols = [0, 1, 2].map((c) => list.map((p, i) => ({ p, i })).filter(({ i }) => i % 3 === c));

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 900px)", () => {
        [-3, 3, -5].forEach((v, i) => {
          gsap.fromTo(
            `.works__col--${i}`,
            { yPercent: -v },
            { yPercent: v, ease: "none", scrollTrigger: { trigger: ".works__cols", start: "top bottom", end: "bottom top", scrub: true } }
          );
        });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    ScrollTrigger.refresh();
  }, [shown, space]);

  // a new filter: the cards rise in again, one after another
  const pick = (s: string) => {
    if (s === space) return;
    setSpace(s);
    setShown(STEP);
    requestAnimationFrame(() => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap.fromTo(
        ref.current.querySelectorAll(".work"),
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.05, overwrite: true }
      );
    });
  };

  // lightbox
  useEffect(() => {
    if (open === null) return;
    const l = getLenis();
    l?.stop();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((o) => (o === null ? o : (o + 1) % total));
      if (e.key === "ArrowLeft") setOpen((o) => (o === null ? o : (o - 1 + total) % total));
    };
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      l?.start();
    };
  }, [open, total]);

  const cur = open === null ? null : pool[open];

  return (
    <section id="projects" ref={ref} className={`works${page ? " works--page" : ""}`}>
      {page ? (
        <div className="works__filters" role="toolbar" aria-label="Filter projects by space">
          <p className="label">Spaces</p>
          <div className="works__tabs">
            {spaces.map((s) => {
              const n = s === "All" ? projects.items.length : projects.items.filter((p) => spaceOf(p.title) === s).length;
              return (
                <button key={s} type="button" className={`ftab${s === space ? " is-on" : ""}`} aria-pressed={s === space} onClick={() => pick(s)}>
                  <span>{s}</span>
                  <em>{String(n).padStart(2, "0")}</em>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="works__head">
          <p className="label">{projects.eyebrow}</p>
          <h2 className="works__title" data-grow-host>
            {lead} <Grow src={projects.items[4].image} /> {rest}
          </h2>
          <p className="works__intro" data-reveal="fade">
            {projects.intro}
          </p>
        </div>
      )}

      <div className="works__cols">
        {cols.map((c, ci) => (
          <ul key={ci} className={`works__col works__col--${ci}`}>
            {c.map(({ p, i }) => (
              <li key={p.slug} className="work" style={{ order: i }}>
                <Tilt max={5}>
                  <button
                    type="button"
                    className="work__btn"
                    onClick={() => setOpen(i)}
                    data-cursor="View"
                    aria-label={`View ${p.title}`}
                  >
                    <img src={p.image} alt={p.title} loading="lazy" />
                  </button>
                </Tilt>
                <p className="work__cap">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  <span>{p.title}</span>
                  <span>{p.category}</span>
                </p>
              </li>
            ))}
          </ul>
        ))}
      </div>

      <div className="works__foot">
        <p className="label">
          {String(list.length).padStart(2, "0")} / {String(total).padStart(2, "0")} projects
        </p>
        {shown < total && (
          <button type="button" className="pill" onClick={() => setShown((n) => Math.min(total, n + STEP))}>
            <span>Load more</span>
            <i aria-hidden>↓</i>
          </button>
        )}
      </div>

      <div className={`lightbox${cur ? " is-open" : ""}`} role="dialog" aria-modal="true" aria-hidden={!cur} inert={!cur}>
        {cur && (
          <>
            <img key={cur.full} src={cur.full} alt={cur.title} />
            <p className="lightbox__cap">
              <span>{String(open! + 1).padStart(2, "0")}</span> {cur.title} <span>{cur.category}</span>
            </p>
          </>
        )}
        <button type="button" className="lightbox__close" onClick={() => setOpen(null)}>
          Close
        </button>
        <button type="button" className="circle lightbox__prev" aria-label="Previous project" onClick={() => setOpen((o) => (o === null ? o : (o - 1 + total) % total))}>
          <Arrow dir="left" />
        </button>
        <button type="button" className="circle lightbox__next" aria-label="Next project" onClick={() => setOpen((o) => (o === null ? o : (o + 1) % total))}>
          <Arrow />
        </button>
      </div>
    </section>
  );
}
