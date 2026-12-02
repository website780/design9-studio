import type { Metadata } from "next";
import PageHero from "@/components/page/PageHero";
import QuoteWall from "@/components/page/QuoteWall";
import Contact from "@/components/sections/Contact";
import { shot, testimonials } from "@/lib/content";

export const metadata: Metadata = {
  title: "Testimonials",
  description: testimonials.intro,
};

export default function TestimonialsPage() {
  const cover = shot("living-room-03");
  return (
    <>
      <PageHero
        label="Testimonials"
        title="Testimonials"
        intro={testimonials.intro}
        image={cover.src}
        caption={`${cover.title} · ${cover.tag}`}
      />
      <QuoteWall />
      <Contact to="/contact" />
    </>
  );
}
