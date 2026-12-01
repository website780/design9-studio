import Grow from "../Grow";
import { about, elements, founder, photos, story } from "@/lib/content";

// "At Design 9 Studio, we create spaces that are not just beautiful — but meaningful."
const statement = story.body[0].split(". ")[0];
const [s1, s2] = statement.split(" — ");

/**
 * The studio: a statement with a photo in its line, then two split cards — the founder on
 * a dark card beside the portrait, and the story of the name on a white card.
 */
export default function Studio() {
  return (
    <section id="studio" className="studio">
      <div className="studio__head">
        <p className="label">{story.eyebrow}</p>
        <h2 className="statement" data-grow-host>
          {s1} <Grow src={about.images[1]} /> — {s2}.
        </h2>
      </div>

      <div className="split">
        <div className="split__card is-dark">
          <p className="label">Founder</p>
          <h3 className="split__title" data-reveal="lines">
            {founder.name}
          </h3>
          <p className="split__role">{founder.role}</p>
          <div className="split__foot">
            <p>{founder.body[0]}</p>
            <p>{founder.body[2]}</p>
          </div>
        </div>
        <figure className="split__media" data-media>
          <img src={founder.image} alt={founder.name} loading="lazy" />
        </figure>
      </div>

      <div className="split is-flip">
        <figure className="split__media" data-media>
          <img src={photos.studio} alt="" loading="lazy" />
        </figure>
        <div className="split__card is-white">
          <p className="label">Design 9</p>
          <h3 className="split__title" data-reveal="lines">
            The name “Design 9”
          </h3>
          <div className="split__foot">
            <p>{story.body[1]}</p>
            <p>{story.body[2]}</p>
            <p className="split__tags">{elements.join(" · ")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
