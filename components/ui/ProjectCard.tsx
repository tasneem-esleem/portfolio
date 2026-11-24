"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import Image from "next/image";
import { useRef } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import Stitches from "@/components/tatreez/Stitches";
import type { Project } from "@/data/types";
import { useFinePointer } from "@/lib/hooks";
import { cornerMotif } from "@/lib/tatreez";

const MAX_TILT = 5; // degrees

/**
 * Pointer-driven 3D tilt plus a spotlight that follows the cursor.
 * Only transform and opacity change, so it stays on the compositor.
 */
function useTiltSpotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const enabled = fine && !reduce;

  const spring = { stiffness: 180, damping: 18, mass: 0.5 };
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);
  const spotX = useMotionValue(0);
  const spotY = useMotionValue(0);

  const onPointerMove = (e: React.PointerEvent) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    spotX.set(e.clientX - r.left);
    spotY.set(e.clientY - r.top);
    if (enabled) {
      rotateY.set((px - 0.5) * MAX_TILT * 2);
      rotateX.set(-(py - 0.5) * MAX_TILT * 2);
    }
  };
  const onPointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return { ref, enabled, rotateX, rotateY, spotX, spotY, onPointerMove, onPointerLeave };
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 16 16" className="size-3.5 rtl:-scale-x-100" aria-hidden="true" fill="none">
      <path d="M5 11L11 5M6 5h5v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ProjectCard({ project }: { project: Project }) {
  const { t } = useLanguage();
  const { ref: cardRef, enabled, rotateX, rotateY, spotX, spotY, onPointerMove, onPointerLeave } =
    useTiltSpotlight();
  const hasLink = project.href !== "#";
  const { featured, creative } = project;

  const titleId = `project-${project.id}`;

  return (
    <motion.article
      aria-labelledby={titleId}
      className={`group relative h-full [perspective:1200px] ${featured ? "md:col-span-2" : ""}`}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      <motion.div
        ref={cardRef}
        style={enabled ? { rotateX, rotateY } : undefined}
        className={`relative flex h-full overflow-hidden rounded-2xl border bg-raised shadow-[var(--shadow)] transition-colors duration-500 will-change-transform ${
          creative ? "border-amber/40 hover:border-amber" : "border-line hover:border-red/50"
        } ${featured ? "flex-col md:flex-row" : "flex-col"}`}
      >
        {/* cursor spotlight (pointer-events none, sits over the card) */}
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-20 -ml-[260px] -mt-[260px] size-[520px] rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{
            x: spotX,
            y: spotY,
            background: `radial-gradient(circle, ${creative ? "rgb(230 162 62 / 0.14)" : "var(--spot)"}, transparent 62%)`,
          }}
        />

        {/* image */}
        <div
          className={`relative overflow-hidden bg-sunken ${
            featured ? "aspect-[16/10] md:aspect-auto md:min-h-[26rem] md:w-[54%] md:shrink-0" : "aspect-[16/10]"
          }`}
        >
          <Image
            src={project.image}
            alt={project.imageAlt}
            fill
            sizes={featured ? "(min-width: 1200px) 900px, (min-width: 768px) 70vw, 100vw" : "(min-width: 1200px) 560px, (min-width: 768px) 50vw, 100vw"}
            className="object-cover transition-transform duration-[900ms] ease-[var(--ease-out-soft)] group-hover:scale-[1.06]"
            priority={featured}
          />
          {/* creative work: letterbox bars with film perforations */}
          {creative && (
            <>
              <span aria-hidden="true" className="absolute inset-x-0 top-0 h-5 bg-[#120d10] [background-image:radial-gradient(circle,rgb(239_232_221/0.55)_1.6px,transparent_2px)] [background-size:14px_100%]" />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-5 bg-[#120d10] [background-image:radial-gradient(circle,rgb(239_232_221/0.55)_1.6px,transparent_2px)] [background-size:14px_100%]" />
            </>
          )}
        </div>

        {/* body */}
        <div className={`relative flex flex-1 flex-col p-6 sm:p-8 ${featured ? "md:p-10" : ""}`}>
          {/* stitched corner, brightens on hover */}
          <Stitches
            cols={7}
            rows={7}
            weight={0.2}
            className="absolute end-4 top-4 size-6 -scale-x-100 opacity-40 transition-opacity duration-500 group-hover:opacity-100 rtl:scale-x-100"
            layers={[{ cells: cornerMotif, color: creative ? "var(--thread-amber)" : "var(--thread-red)" }]}
          />

          {(featured || creative) && (
            <p className={`mb-3 text-sm font-medium ${creative ? "text-amber-text" : "text-red"}`}>
              {featured ? t.projects.featuredLabel : t.projects.creativeLabel}
            </p>
          )}

          <h3
            id={titleId}
            className={`pe-8 ${featured ? "text-[clamp(1.9rem,3.4vw,2.6rem)]" : "text-2xl"}`}
          >
            {hasLink ? (
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="outline-none after:absolute after:inset-0 after:z-30 after:rounded-2xl focus-visible:after:outline-2 focus-visible:after:outline-amber"
              >
                {project.title}
              </a>
            ) : (
              project.title
            )}
          </h3>
          <p className="mt-1.5 text-sm text-muted">{project.kind}</p>

          <p className="mt-5 text-muted">{project.description}</p>

          {project.highlights && (
            <ul className="mt-6 space-y-2.5">
              {project.highlights.map((h) => (
                <li key={h} className="flex gap-3">
                  <svg viewBox="0 0 10 10" className="mt-[0.5em] size-2.5 shrink-0 text-red" aria-hidden="true">
                    <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          )}

          <ul className="mt-7 flex flex-wrap gap-2">
            {project.tech.map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-dashed border-line px-2.5 py-1 text-[0.8rem] text-muted"
              >
                {tech}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-8">
            {hasLink ? (
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-red">
                {t.projects.visit}
                <ExternalIcon />
              </span>
            ) : (
              <span className="text-sm text-faint">{t.projects.noLink}</span>
            )}
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}
