import type { Metadata } from "next";
import PageHero from "@/components/page/PageHero";
import ServiceIndex from "@/components/page/ServiceIndex";
import Testimonials from "@/components/sections/Testimonials";
import Contact from "@/components/sections/Contact";
import { services, shot } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Services",
  description: services.intro,
};

export default function ServicesPage() {
  const cover = shot("reception-02");
  return (
    <>
      <PageHero label="Our Services" title="Services" intro={services.intro} image={cover.src} caption={`${cover.title} · ${cover.tag}`} />
      <ServiceIndex />
      <Testimonials />
      <Contact to="/contact" />
    </>
  );
}
