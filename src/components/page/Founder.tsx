import { about, founder, photos, story } from "@/lib/content";
import NineGrid from "./NineGrid";

/**
 * The founder on a dark card beside the portrait; then the story of the name on a white card
 * beside the nine elements, set out as a grid where the ninth — commitment — stands apart.
 */
export default function Founder() {
  return (
    <section id="founder" className="studio studio--about">
      <div className="split">
        <div className="split__card is-dark" data-header="dark">
          <p className="label">Founder</p>
          <h3 className="split__title" data-reveal="lines">
            {founder.name}
          </h3>
          <p className="split__role">{founder.role}</p>
          <div className="split__foot">
            {founder.body.map((p) => (
              <p key={p.slice(0, 20)}>{p}</p>
            ))}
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
          </div>
        </div>
      </div>

      <div className="nine">
        <div className="nine__head">
          <p className="label">Nine elements</p>
          <p className="nine__lead" data-reveal="lines">
            {about.lead}
          </p>
          <p className="nine__body" data-reveal="fade">
            {about.body[0]}
          </p>
        </div>
        <NineGrid />
      </div>
    </section>
  );
}
