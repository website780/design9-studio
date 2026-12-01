import { testimonials } from "@/lib/content";

const items = testimonials.items;

/** Every client's words: each quote set large in serif with its number and name, under a hairline that draws itself. */
export default function QuoteWall() {
  return (
    <section className="qwall">
      <ol className="qwall__list">
        {items.map((t, i) => (
          <li key={t.name} className="qwall__item">
            <i data-rule />
            <p className="qwall__num label">
              {String(i + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </p>
            <blockquote className="qwall__quote" data-reveal="lines">
              “{t.quote}”
            </blockquote>
            <p className="qwall__name">
              <span className="label">Client</span>
              {t.name}
            </p>
          </li>
        ))}
      </ol>
    </section>
  );
}
