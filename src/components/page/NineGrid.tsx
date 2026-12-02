"use client";
import { useEffect, useRef } from "react";
import Roll, { rollIn, rollOut } from "../Roll";
import { elements } from "@/lib/content";

/*
 * The nine elements as tiles, each with a hairline drawing of what it stands for. The drawings
 * sketch themselves in faintly when the grid comes into view; on hover the tile turns ink and its
 * drawing is drawn again, stroke by stroke, while the word rolls (as in the menu). On touch screens
 * the drawings are drawn in full as the grid scrolls into view.
 *
 * Every stroke is a path with pathLength="1", so one dash length animates any of them.
 * Drawings sit in a 120 x 120 box.
 */

type Art = { d: string; fill?: "a" | "b" | "c" | "glow" }[];

// wavy grain lines for Texture
const grain = [26, 38, 50, 62, 74, 86, 98].map((y, k) => {
  const a = [5, -7, 4, -9, 6, -4, 7][k];
  return { d: `M14 ${y} C 40 ${y - a}, 74 ${y + a}, 106 ${y - a / 2}` };
});

const ART: Record<string, Art> = {
  // fluted panel: upright lines, one after another
  Line: [30, 45, 60, 75, 90].map((x) => ({ d: `M${x} 14 V106` })),
  // a square and a circle overlapping
  Shape: [{ d: "M18 18 H76 V76 H18 Z" }, { d: "M102 76 A26 26 0 1 1 50 76 A26 26 0 1 1 102 76" }],
  // a square extruded into a cube
  Form: [
    { d: "M20 46 H76 V102 H20 Z" },
    { d: "M20 46 L44 22 H100 L76 46" },
    { d: "M100 22 V78 L76 102" },
  ],
  // a room in one-point perspective, a door in the far wall
  Space: [
    { d: "M42 40 H78 V78 H42 Z" },
    { d: "M42 40 L10 10 M78 40 L110 10 M78 78 L110 110 M42 78 L10 110" },
    { d: "M54 78 V58 H66 V78" },
  ],
  Texture: grain,
  // a pendant and the pool of light under it
  Light: [
    { d: "M60 6 V34" },
    { d: "M48 34 H72 L84 52 H36 Z" },
    { d: "M40 56 L20 102 H100 L80 56 Z", fill: "glow" },
    { d: "M28 106 H92" },
  ],
  // three swatches that fill as they overlap
  Colour: [
    { d: "M68 46 A22 22 0 1 1 24 46 A22 22 0 1 1 68 46", fill: "a" },
    { d: "M96 46 A22 22 0 1 1 52 46 A22 22 0 1 1 96 46", fill: "b" },
    { d: "M82 72 A22 22 0 1 1 38 72 A22 22 0 1 1 82 72", fill: "c" },
  ],
  // squares growing from one corner
  Scale: [16, 36, 60, 88].map((s) => ({ d: `M16 104 V${104 - s} H${16 + s} V104 Z` })),
  // a loop that never ends
  Commitment: [
    { d: "M60 60 C 74 38, 104 38, 104 60 C 104 82, 74 82, 60 60 C 46 38, 16 38, 16 60 C 16 82, 46 82, 60 60" },
  ],
};

export default function NineGrid() {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        el.classList.add("is-in");
        io.disconnect();
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ol ref={ref} className="nine__grid">
      {elements.map((name, c) => {
        const art = ART[name] ?? [];
        const key = c === elements.length - 1;
        return (
          <li
            key={name}
            className={`nine__cell${key ? " is-key" : ""}`}
            style={{ "--c": c } as React.CSSProperties}
            onMouseEnter={rollIn}
            onMouseLeave={rollOut}
            data-reveal="fade"
          >
            <span className="label">{String(c + 1).padStart(2, "0")}</span>
            <svg className="nine__art" viewBox="0 0 120 120" aria-hidden>
              {art.map((p, i) => (
                <path
                  key={i}
                  d={p.d}
                  pathLength={1}
                  className={p.fill ? `is-fill is-${p.fill}` : undefined}
                  style={{ "--i": i } as React.CSSProperties}
                />
              ))}
              {key && <path d={art[0].d} pathLength={1} className="nine__trace" />}
            </svg>
            <b>
              <Roll text={name} />
            </b>
          </li>
        );
      })}
    </ol>
  );
}
