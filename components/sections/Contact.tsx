"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useMemo, useRef } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import Stitches from "@/components/tatreez/Stitches";
import CopyEmailButton from "@/components/ui/CopyEmailButton";
import Magnetic from "@/components/ui/Magnetic";
import { Reveal, RevealItem } from "@/components/ui/Reveal";
import { heroStar } from "@/lib/tatreez";

const ICONS: Record<string, React.ReactNode> = {
  LinkedIn: (
    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3zM9.5 9.75h3.8v1.5h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1v5.45h-4v-4.83c0-1.15-.02-2.63-1.6-2.63-1.6 0-1.85 1.25-1.85 2.55v4.91h-4z" />
  ),
  GitHub: (
    <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
  ),
};

export default function Contact() {
  const { t, dir } = useLanguage();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const star = useMemo(() => heroStar(12), []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const starY = useTransform(scrollYProgress, [0, 1], [120, 0]);
  const starRotate = useTransform(scrollYProgress, [0, 1], [dir === "rtl" ? 30 : -30, 0]);

  return (
    <section
      id="contact"
      ref={ref}
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden py-28 md:py-40"
    >
      {/* a large star rising into place behind the call to action */}
      <motion.div
        aria-hidden="true"
        className="absolute -bottom-24 -end-28 -z-10 w-[min(80vw,34rem)] opacity-[0.11] md:-end-16"
        style={reduce ? undefined : { y: starY, rotate: starRotate }}
      >
        <Stitches
          cols={star.size}
          rows={star.size}
          weight={0.16}
          className="size-full"
          layers={[
            { cells: star.outer, color: "var(--thread-red)" },
            { cells: star.inner, color: "var(--thread-amber)" },
            { cells: star.rays, color: "var(--thread-red)" },
            { cells: star.heart, color: "var(--thread-red)" },
          ]}
        />
      </motion.div>

      <div className="container-x">
        <Reveal stagger className="max-w-4xl">
          <RevealItem>
            <h2
              id="contact-title"
              className="text-[clamp(2.75rem,8vw,6.25rem)] leading-[1.02] tracking-[-0.02em]"
            >
              {t.contact.title}
            </h2>
          </RevealItem>
          <RevealItem as="p" className="mt-8 max-w-[52ch] text-lg text-muted">
            {t.contact.body}
          </RevealItem>

          <RevealItem className="mt-10">
            <a
              href={`mailto:${t.contact.email}`}
              dir="ltr"
              className="group inline-block break-all font-display text-[clamp(1.35rem,3.4vw,2.25rem)] font-medium"
            >
              <span className="bg-[linear-gradient(var(--thread-red),var(--thread-red))] bg-[length:0%_2px] bg-bottom-left bg-no-repeat pb-1 transition-[background-size] duration-500 ease-[var(--ease-thread)] group-hover:bg-[length:100%_2px]">
                {t.contact.email}
              </span>
            </a>
          </RevealItem>

          <RevealItem className="mt-10 flex flex-wrap items-center gap-4">
            <Magnetic>
              <CopyEmailButton />
            </Magnetic>
            <Magnetic>
              <a
                href={`mailto:${t.contact.email}`}
                className="inline-flex h-14 items-center rounded-full border border-ink/25 px-8 text-lg font-medium transition-colors hover:border-ink"
              >
                {t.contact.sendEmail}
              </a>
            </Magnetic>
          </RevealItem>

          <RevealItem as="div" className="mt-14">
            <ul className="flex flex-wrap gap-x-10 gap-y-4">
              {t.contact.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-3 text-muted transition-colors hover:text-ink"
                  >
                    <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                      {ICONS[s.label]}
                    </svg>
                    <span>
                      <span className="font-medium text-ink">{s.label}</span>
                      <span className="ms-2 text-sm" dir="ltr">
                        @{s.handle}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </RevealItem>
        </Reveal>
      </div>
    </section>
  );
}
