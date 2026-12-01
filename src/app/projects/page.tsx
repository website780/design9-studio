import type { Metadata } from "next";
import PageHero from "@/components/page/PageHero";
import Projects from "@/components/sections/Projects";
import Contact from "@/components/sections/Contact";
import { projects, shot } from "@/lib/content";

export const metadata: Metadata = {
  title: "Our Projects",
  description: projects.intro,
};

export default function ProjectsPage() {
  const cover = shot("living-dining-01");
  return (
    <>
      <PageHero label="Our Projects" title="Projects" intro={projects.intro} image={cover.src} caption={`${cover.title} · ${cover.tag}`} />
      <Projects mode="page" />
      <Contact to="/contact" />
    </>
  );
}
