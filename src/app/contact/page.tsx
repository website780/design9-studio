import type { Metadata } from "next";
import PageHero from "@/components/page/PageHero";
import Visit from "@/components/page/Visit";
import { Enquiry } from "@/components/sections/Contact";
import { about, shot, studio } from "@/lib/content";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Design 9 Studio, ${studio.address}. ${studio.phone}.`,
};

export default function ContactPage() {
  const cover = shot("living-dining-02");
  return (
    <>
      <PageHero label="Contact Us" title="Contact" intro={about.body[1]} image={cover.src} caption={`${cover.title} · ${cover.tag}`} />
      <section className="contact contact--page">
        <Enquiry />
      </section>
      <Visit />
    </>
  );
}
