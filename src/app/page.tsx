import Hero from "@/components/sections/Hero";
import About, { AboutMore } from "@/components/sections/About";
import Reel from "@/components/sections/Reel";
import Projects from "@/components/sections/Projects";
import Services from "@/components/sections/Services";
import WhyUs from "@/components/sections/WhyUs";
import Process from "@/components/sections/Process";
import Testimonials from "@/components/sections/Testimonials";
import Contact from "@/components/sections/Contact";

// Our Story, the founder and the FAQ live on the About page.
export default function Home() {
  return (
    <>
      {/* the hero stays pinned only until About has slid over it */}
      <div className="lead">
        <Hero />
        <About />
      </div>
      <AboutMore />
      <Reel />
      <Projects />
      <Services />
      <WhyUs />
      <Process />
      <Testimonials />
      <Contact />
    </>
  );
}
