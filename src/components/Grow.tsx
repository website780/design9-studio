/**
 * A photo set inside a line of type. Inside a `data-grow-host` heading it starts large beside
 * the words and shrinks into the line as you scroll (see useReveals).
 */
export default function Grow({ src, origin = "left" }: { src: string; origin?: "left" | "right" | "center" }) {
  return (
    <span className={`grow grow--${origin}`} aria-hidden>
      <span className="grow__img">
        <img src={src} alt="" loading="lazy" />
      </span>
    </span>
  );
}
