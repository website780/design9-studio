"use client";
import { useRef, useState } from "react";
import { go } from "@/lib/nav";
import { contact, photos, studio } from "@/lib/content";
import { gsap, prefersReducedMotion, useIsoLayoutEffect } from "@/lib/gsap";

/**
 * Work with us: a photograph rises as a rounded card and opens to the full screen, then the
 * call arrives in large type. On the home page it leads to the form below; on the other pages
 * to the contact page.
 */
export function Cta({ to = "#enquiry", label = "Send an enquiry" }: { to?: string; label?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    if (prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: ref.current, start: "top top", end: "bottom bottom", scrub: true },
      });
      tl.fromTo(
        ".cta__frame",
        { clipPath: "inset(20% 22% 20% 22% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 0.55, ease: "power2.inOut" },
        0
      )
        .fromTo(".cta__img", { scale: 1.3 }, { scale: 1, duration: 0.55, ease: "power2.out" }, 0)
        .fromTo(".cta__in > *", { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 0.2, stagger: 0.06 }, 0.55)
        .to({}, { duration: 0.15 }, 0.85);
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <div ref={ref} className="cta-pin">
      <div className="cta">
        <div className="cta__frame" data-header="dark">
          <img className="cta__img" src={photos.cta} alt="" loading="lazy" />
          <i className="cta__shade" aria-hidden />
        </div>
        <div className="cta__in">
          <div className="cta__main">
            <p className="label">Design 9 Studio</p>
            <h2 className="cta__title">{contact.eyebrow}.</h2>
          </div>
          <div className="cta__side">
            <p>{contact.body}</p>
            <a href={to} className="pill pill--light" onClick={(e) => go(e, to)}>
              <span>{label}</span>
              <i aria-hidden>→</i>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/** The enquiry form beside the studio's details (opens the visitor's email app). */
export function Enquiry() {
  const [sent, setSent] = useState(false);

  const submit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = [
      `Name: ${f.get("name") ?? ""}`,
      `Email: ${f.get("email") ?? ""}`,
      `Phone: ${f.get("phone") ?? ""}`,
      "",
      String(f.get("message") ?? ""),
    ].join("\n");
    window.location.href = `mailto:${studio.email}?subject=${encodeURIComponent("Project enquiry — Design 9 Studio")}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };

  return (
    <div id="enquiry" className="enquiry">
      <div className="enquiry__head">
        <p className="label">Enquiry</p>
        <h3 className="serif-l" data-reveal="lines">
          {contact.title[0]}
          <br />
          {contact.title[1]}
        </h3>
        <dl className="enquiry__rows">
          <div>
            <dt className="label">Email</dt>
            <dd>
              <a href={`mailto:${studio.email}`}>{studio.email}</a>
            </dd>
          </div>
          <div>
            <dt className="label">Phone</dt>
            <dd>
              <a href={studio.phoneHref}>{studio.phone}</a>
            </dd>
          </div>
          <div>
            <dt className="label">Studio</dt>
            <dd>{studio.address}</dd>
          </div>
        </dl>
      </div>

      <form className="enquiry__form" onSubmit={submit}>
        <label>
          <span className="label">Name</span>
          <input name="name" required autoComplete="name" />
        </label>
        <label>
          <span className="label">Email</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          <span className="label">Phone</span>
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label className="is-wide">
          <span className="label">Tell us about your space</span>
          <textarea name="message" rows={4} />
        </label>
        <div className="enquiry__send">
          <button type="submit" className="pill">
            <span>{sent ? "Opening your email…" : "Send enquiry"}</span>
            <i aria-hidden>→</i>
          </button>
          <p className="label">Opens your email app with the details filled in.</p>
        </div>
      </form>
    </div>
  );
}

/**
 * The inside pages' closing call, quieter than the home page's: one rounded photograph inside the
 * margins (unveiled as it scrolls in, drifting a little) with the words and a button on it.
 */
export function CtaBand({ to = "/contact" }: { to?: string }) {
  return (
    <div className="cta-band">
      <div className="cta-band__card" data-header="dark" data-media>
        <img src={photos.cta} alt="" loading="lazy" />
        <i className="cta-band__shade" aria-hidden />
        <div className="cta-band__in">
          <div>
            <p className="label">Design 9 Studio</p>
            <h2 className="cta-band__title">{contact.eyebrow}.</h2>
          </div>
          <div className="cta-band__side">
            <p>{contact.body}</p>
            <a href={to} className="pill pill--light" onClick={(e) => go(e, to)}>
              <span>Get in touch</span>
              <i aria-hidden>→</i>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Home page: the full-screen call, then the form. Inside pages pass `to` and get the compact
 * band leading to the contact page.
 */
export default function Contact({ to }: { to?: string }) {
  if (to)
    return (
      <section id="contact" className="contact contact--band">
        <CtaBand to={to} />
      </section>
    );
  return (
    <section id="contact" className="contact">
      <Cta />
      <Enquiry />
    </section>
  );
}
