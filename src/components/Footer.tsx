"use client";
import { go } from "@/lib/nav";
import { brand, hero, nav, studio } from "@/lib/content";

/** A rounded card on paper: logo and line, the tagline in serif, links, and the base row. */
export default function Footer() {
  const [a, b] = hero.taglines[0];
  return (
    <footer className="foot">
      <div className="foot__card">
        <div className="foot__top">
          <img src={brand.logo} alt="Design 9 Studio" className="foot__logo" />
          <span className="label">
            {a} {b}
          </span>
        </div>

        <div className="foot__mid">
          <div className="foot__lead">
            <h2 className="foot__title">
              {a}
              <br />
              {b.toLowerCase()}.
            </h2>
            <p>{hero.intro.split(". ")[0]}.</p>
          </div>
          <div className="foot__cols">
            <div>
              <p className="label">Explore</p>
              <ul>
                {nav.map((n) => (
                  <li key={n.href}>
                    <a href={n.href} onClick={(e) => go(e, n.href)}>
                      {n.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label">Follow</p>
              <ul>
                {studio.socials.map((s) => (
                  <li key={s.label}>
                    <a href={s.href} target="_blank" rel="noreferrer">
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="label">Contact</p>
              <ul>
                <li>
                  <a href="/contact" onClick={(e) => go(e, "/contact")}>
                    Send an enquiry
                  </a>
                </li>
                <li>
                  <a href={`mailto:${studio.email}`}>Email us</a>
                </li>
                <li>
                  <a href={studio.phoneHref}>{studio.phone}</a>
                </li>
                <li className="foot__addr">{studio.address}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="foot__base">
          <p className="label">© {studio.name} {new Date().getFullYear()}</p>
          <p className="label foot__where">
            {/* a map pin */}
            <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden>
              <path
                d="M12 21.5s-6.5-6.1-6.5-11.2a6.5 6.5 0 0 1 13 0c0 5.1-6.5 11.2-6.5 11.2Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <circle cx="12" cy="10.2" r="2.3" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            Ghatkopar, Mumbai
          </p>
          <a href="#top" className="label" onClick={(e) => go(e, "#top")}>
            Back to top ↑
          </a>
        </div>
      </div>
    </footer>
  );
}
