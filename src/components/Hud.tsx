type Item = { title: string | string[]; body: string };

/**
 * The overlay for a full-screen scroll scene: a label, the current title and text bottom-left,
 * a large index bottom-right, a progress line with a tick per stop, and dots on the right.
 * Progress comes from the `--p` custom property on an ancestor (0 → 1).
 */
export default function Hud({
  label,
  items,
  active,
  tone = "dark",
  progressVar,
  caps = false,
}: {
  /** small line above the title; leave out for none */
  label?: string;
  items: Item[];
  active: number;
  tone?: "dark" | "light";
  /** read progress from this custom property instead of --p */
  progressVar?: string;
  /** set the line under the title in small capitals */
  caps?: boolean;
}) {
  const n = items.length;
  const state = (i: number) => (i === active ? " is-on" : i < active ? " is-past" : "");
  return (
    <div
      className={`hud hud--${tone}${caps ? " hud--caps" : ""}`}
      style={progressVar ? ({ "--p": `var(${progressVar}, 0)` } as React.CSSProperties) : undefined}
    >
      <ol className="hud__dots" aria-hidden>
        {items.map((_, i) => (
          <li key={i} className={state(i)} />
        ))}
      </ol>

      <div className="hud__copy">
        {label && (
          <p className="hud__label">
            <i aria-hidden />
            {label}
          </p>
        )}
        <div className="hud__stack">
          {items.map((it, i) => (
            <div key={i} className={`hud__item${state(i)}`} aria-hidden={i !== active}>
              <h3 className="hud__title">
                {(Array.isArray(it.title) ? it.title : [it.title]).map((l, j) => (
                  <span key={j} className="ln">
                    <span style={{ transitionDelay: i === active ? `${0.12 + j * 0.07}s` : "0s" }}>{l}</span>
                  </span>
                ))}
              </h3>
              <p className="hud__body">{it.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="hud__num" aria-hidden>
        <span className="hud__big">
          {items.map((_, i) => (
            <b key={i} className={state(i)}>
              {String(i + 1).padStart(2, "0")}
            </b>
          ))}
        </span>
        <span className="hud__of">of {String(n).padStart(2, "0")}</span>
      </div>

      <div className="hud__bar" aria-hidden>
        <i className="hud__fill" />
        {items.map((_, i) => (
          <b key={i} className={i <= active ? "is-on" : ""} style={{ left: `${n > 1 ? (i / (n - 1)) * 100 : 0}%` }} />
        ))}
      </div>
    </div>
  );
}
