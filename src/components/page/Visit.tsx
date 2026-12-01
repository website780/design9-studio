"use client";
import { useState } from "react";
import { studio } from "@/lib/content";

const q = encodeURIComponent(studio.address);
const EMBED = `https://www.google.com/maps?q=${q}&z=16&output=embed`;
const MAP = `https://www.google.com/maps/search/?api=1&query=${q}`;

/**
 * Visit the studio: a Google map of the address in a rounded frame, toned to the site's colours,
 * with the studio's details on a dark card over its corner. The map only takes the mouse wheel
 * after a click, so scrolling down the page never gets caught in it.
 */
export default function Visit() {
  const [live, setLive] = useState(false);
  return (
    <section className="visit">
      <div className="visit__in">
        <div className={`visit__frame${live ? " is-live" : ""}`} onMouseLeave={() => setLive(false)}>
          <iframe
            title="Design 9 Studio on Google Maps"
            src={EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <button type="button" className="visit__shield" onClick={() => setLive(true)} aria-label="Use the map">
            <span className="visit__hint label">Click to explore the map</span>
          </button>
        </div>

        <div className="visit__card">
          <p className="label">Visit the studio</p>
          <p className="visit__addr">{studio.address}</p>
          <dl className="visit__links">
            <div>
              <dt className="label">Call</dt>
              <dd>
                <a href={studio.phoneHref}>{studio.phone}</a>
              </dd>
            </div>
            <div>
              <dt className="label">Mail</dt>
              <dd>
                <a href={`mailto:${studio.email}`}>{studio.email}</a>
              </dd>
            </div>
            <div>
              <dt className="label">Follow</dt>
              <dd className="visit__socials">
                {studio.socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer">
                    {s.label}
                  </a>
                ))}
              </dd>
            </div>
          </dl>
          <a className="pill pill--light" href={MAP} target="_blank" rel="noreferrer">
            <span>Get directions</span>
            <i aria-hidden>↗</i>
          </a>
        </div>
      </div>
    </section>
  );
}
