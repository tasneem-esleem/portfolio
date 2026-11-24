"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import ProjectCard from "@/components/ui/ProjectCard";
import { Reveal } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";

export default function Projects() {
  const { t } = useLanguage();

  return (
    <section id="projects" aria-labelledby="projects-title" className="py-20 md:py-28">
      <div className="container-x">
        <SectionHeading id="projects-title" title={t.projects.title} intro={t.projects.intro} />

        <div className="grid gap-6 md:grid-cols-2 md:gap-8">
          {t.projects.items.map((project, i) => (
            <Reveal
              key={project.id}
              className={project.featured ? "md:col-span-2" : ""}
              delay={project.featured ? 0 : (i % 2) * 0.1}
            >
              <ProjectCard project={project} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
