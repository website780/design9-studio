import Grow from "../Grow";
import { about, story } from "@/lib/content";

// "At Design 9 Studio, we create spaces that are not just beautiful — but meaningful."
const [first, ...rest] = story.body[0].split(". ");
const [s1, s2] = first.split(" — ");
const paragraphs = [rest.join(". "), story.body[1], story.body[2]];

/**
 * Our Story, kept compact: the opening line as a statement with a photo set in it, the rest of
 * the story in three short columns, and the studio's figures in one small row beneath.
 */
export default function Story() {
  return (
    <section id="story" className="story-sec">
      <div className="studio__head">
        <p className="label">{story.eyebrow}</p>
        <h2 className="statement" data-grow-host>
          {s1} <Grow src={about.images[1]} /> — {s2}.
        </h2>
      </div>

      <div className="story-sec__body">
        {paragraphs.map((p) => (
          <p key={p.slice(0, 20)} data-reveal="fade">
            {p}
          </p>
        ))}
      </div>

      <ul className="story-sec__stats">
        {about.stats.map((s) => (
          <li key={s.label}>
            <i data-rule />
            <b>
              <span data-count={s.value}>{s.value}</span>
              {s.suffix}
            </b>
            <span className="label">{s.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
