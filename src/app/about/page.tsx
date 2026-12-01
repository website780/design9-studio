import type { Metadata } from "next";
import PageHero from "@/components/page/PageHero";
import Story from "@/components/page/Story";
import FilmStrip from "@/components/page/FilmStrip";
import Founder from "@/components/page/Founder";
// Hidden for now (may come back later): the work-process steps and the FAQs.
// import Steps from "@/components/page/Steps";
// import Faq from "@/components/page/Faq";
import Contact from "@/components/sections/Contact";
import { hero, shot, story } from "@/lib/content";

export const metadata: Metadata = {
  title: "About Us",
  description: story.body[0],
};

const STRIP = ["living-room-04", "bedroom-03", "kitchen-01", "entrance-01", "living-room-07", "bedroom-08"].map((s) => shot(s));

export default function AboutPage() {
  const cover = shot("living-room-06");
  return (
    <>
      <PageHero label="About Us" title="About Us" intro={hero.intro} image={cover.src} caption={`${cover.title} · ${cover.tag}`} />
      <Story />
      <FilmStrip label="Design 9 Studio" title={story.body[2].split(". ")[0] + "."} shots={STRIP} />
      <Founder />
      {/* <Steps /> */}
      {/* <Faq /> */}
      <Contact to="/contact" />
    </>
  );
}
