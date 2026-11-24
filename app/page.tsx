import dynamic from "next/dynamic";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import SiteChrome from "@/components/layout/SiteChrome";
import About from "@/components/sections/About";
import Hero from "@/components/sections/Hero";
import { TatreezDivider } from "@/components/tatreez/Patterns";

// Below-the-fold sections are split into their own chunks (still server-rendered).
const Projects = dynamic(() => import("@/components/sections/Projects"));
const Skills = dynamic(() => import("@/components/sections/Skills"));
const Contact = dynamic(() => import("@/components/sections/Contact"));

export default function Home() {
  return (
    <>
      <SiteChrome />
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <About />
        <TatreezDivider />
        <Projects />
        <TatreezDivider />
        <Skills />
        <TatreezDivider />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
