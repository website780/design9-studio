"use client";
import { useRef, useState } from "react";
import { services } from "@/lib/content";
import { gsap, ScrollTrigger, useIsoLayoutEffect } from "@/lib/gsap";

const items = services.items;

/**
 * Every service in full: the texts scroll on the right while, on the left, a held frame wipes
 * from one photograph to the next and a counter rolls to the service you are reading.
 * The wipe is tied to the scroll position (not a timed transition), so however fast you scroll the
 * photograph never falls behind the text. On phones each service shows its own photograph above
 * its text.
 */
export default function ServiceIndex() {
  const ref = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useIsoLayoutEffect(() => {
    const el = ref.current!;
    const ctx = gsap.context(() => {
      const list = gsap.utils.toArray<HTMLElement>(".sidx__item", el);
      const pics = gsap.utils.toArray<HTMLElement>(".sidx__pic", el);
      list.forEach((item, i) => {
        ScrollTrigger.create({
          trigger: item,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (s) => s.isActive && setActive(i),
        });
        if (i === 0) return;
        // the next photograph rises over the last one as its text comes up the screen
        const scroll = { trigger: item, start: "top 90%", end: "top 30%", scrub: true };
        gsap.fromTo(
          pics[i],
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: scroll }
        );
        gsap.fromTo(
          pics[i].querySelector("img"),
          { scale: 1.2 },
          { scale: 1, ease: "none", scrollTrigger: { ...scroll, end: "top 10%" } }
        );
      });
    }, el);
    return () => ctx.revert();
  }, []);

  const state = (i: number) => (i === active ? " is-on" : i < active ? " is-past" : "");

  return (
    <section ref={ref} className="sidx">
      <div className="sidx__media" aria-hidden>
        <div className="sidx__frame" data-header="dark">
          {items.map((s, i) => (
            <div key={s.title} className="sidx__pic">
              <img src={s.image} alt="" loading={i < 2 ? "eager" : "lazy"} />
            </div>
          ))}
          <p className="sidx__count label">
            <span className="sidx__roll">
              {/* the column holds every number, so one step is 1/n of its height */}
              <span style={{ transform: `translateY(${(-active * 100) / items.length}%)` }}>
                {items.map((_, i) => (
                  <b key={i}>{String(i + 1).padStart(2, "0")}</b>
                ))}
              </span>
            </span>
            / {String(items.length).padStart(2, "0")}
          </p>
          <p className="sidx__name label">{items[active].title}</p>
        </div>
      </div>

      <ol className="sidx__list">
        {items.map((s, i) => (
          <li key={s.title} id={s.title.toLowerCase().replace(/\W+/g, "-")} className={`sidx__item${state(i)}`}>
            <figure className="sidx__inline">
              <img src={s.image} alt="" loading="lazy" />
            </figure>
            <span className="sidx__num label">{String(i + 1).padStart(2, "0")}</span>
            <h2 className="sidx__title" data-reveal="lines">
              {s.title}
            </h2>
            <div className="sidx__body">
              {s.body.map((p) => (
                <p key={p.slice(0, 20)} data-reveal="fade">
                  {p}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
