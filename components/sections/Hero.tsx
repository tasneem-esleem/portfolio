"use client";

import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { useMemo, useRef } from "react";
import { useIntro } from "@/components/providers/IntroProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { HemBand, Lattice } from "@/components/tatreez/Patterns";
import Stitches from "@/components/tatreez/Stitches";
import Magnetic from "@/components/ui/Magnetic";
import { heroStar } from "@/lib/tatreez";

const EASE = [0.22, 1, 0.36, 1] as const;

const lineVariants: Variants = {
  hidden: {},
  shown: (i: number) => ({ transition: { staggerChildren: 0.045, delayChildren: 0.15 + i * 0.18 } }),
};
const glyphVariants: Variants = {
  hidden: { y: "105%" },
  shown: { y: "0%", transition: { duration: 0.9, ease: EASE } },
};
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  shown: (delay: number) => ({ opacity: 1, y: 0, transition: { duration: 0.8, delay, ease: EASE } }),
};

/**
 * One line of the name, revealed from behind a mask.
 * Latin names reveal letter by letter; Arabic reveals the whole word,
 * because splitting Arabic letters would break their joined forms.
 */
function NameLine({ text, index, split, play }: { text: string; index: number; split: boolean; play: boolean }) {
  const pieces = split ? [...text] : [text];
  return (
    <span className="block overflow-hidden pb-[0.14em] -mb-[0.14em] pt-[0.06em]">
      <motion.span
        className="inline-block"
        custom={index}
        variants={lineVariants}
        initial="hidden"
        animate={play ? "shown" : "hidden"}
      >
        {pieces.map((ch, i) => (
          <motion.span key={i} className="inline-block will-change-transform" variants={glyphVariants}>
            {ch}
          </motion.span>
        ))}
      </motion.span>
    </span>
  );
}

export default function Hero() {
  const { t, locale, dir } = useLanguage();
  const { ready } = useIntro();
  const { scrollTo } = useSmoothScroll();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const star = useMemo(() => heroStar(16), []);

  // parallax: decorative layers drift at different speeds as the hero scrolls away
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const starY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const starRotate = useTransform(scrollYProgress, [0, 1], [0, dir === "rtl" ? -22 : 22]);
  const latticeY = useTransform(scrollYProgress, [0, 1], [0, 70]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -50]);
  const hemY = useTransform(scrollYProgress, [0, 1], [0, -30]);

  const play = ready;
  const split = locale !== "ar";
  const anim = play ? "shown" : "hidden";

  const jump = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollTo(id);
  };

  return (
    <section
      id="top"
      ref={ref}
      aria-labelledby="hero-name"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden pb-24 pt-[calc(var(--nav-h)+2rem)]"
    >
      {/* lattice texture, fading out from behind the star */}
      <motion.div
        aria-hidden="true"
        className="absolute -inset-y-20 inset-x-0 -z-10 opacity-70"
        style={{
          y: reduce ? 0 : latticeY,
          maskImage: `radial-gradient(ellipse 55% 60% at ${dir === "rtl" ? "22%" : "78%"} 45%, #000 10%, transparent 75%)`,
          WebkitMaskImage: `radial-gradient(ellipse 55% 60% at ${dir === "rtl" ? "22%" : "78%"} 45%, #000 10%, transparent 75%)`,
        }}
      >
        <Lattice className="size-full" />
      </motion.div>

      <div className="container-x grid items-center gap-y-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-x-10">
        {/* ---------- text ---------- */}
        <motion.div style={{ y: reduce ? 0 : textY }} className="relative z-10">
          <h1
            id="hero-name"
            aria-label={`${t.hero.firstName} ${t.hero.lastName}`}
            className="font-display text-[clamp(3.4rem,11vw,8.25rem)] font-semibold leading-[0.95] tracking-[-0.02em]"
          >
            <span aria-hidden="true">
              <NameLine key={`${locale}-1`} text={t.hero.firstName} index={0} split={split} play={play} />
              <span className="block md:ps-[0.55em]">
                <NameLine key={`${locale}-2`} text={t.hero.lastName} index={1} split={split} play={play} />
              </span>
            </span>
          </h1>

          <motion.p
            variants={fadeUp}
            custom={0.75}
            initial="hidden"
            animate={anim}
            className="mt-8 flex items-center gap-3 text-[clamp(1.125rem,2vw,1.375rem)] font-medium"
          >
            <svg viewBox="0 0 10 10" className="size-3.5 shrink-0 text-red" aria-hidden="true">
              <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {t.hero.role}
          </motion.p>

          <motion.p
            variants={fadeUp}
            custom={0.9}
            initial="hidden"
            animate={anim}
            className="mt-4 max-w-[40ch] text-muted"
          >
            {t.hero.intro}
          </motion.p>

          <motion.div
            variants={fadeUp}
            custom={1.05}
            initial="hidden"
            animate={anim}
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <Magnetic>
              <a
                href="#projects"
                onClick={(e) => jump(e, "projects")}
                className="inline-flex h-12 items-center rounded-full bg-red px-7 font-medium text-bg shadow-[var(--shadow)] transition-colors hover:bg-red-strong"
              >
                {t.hero.primaryCta}
              </a>
            </Magnetic>
            <Magnetic>
              <a
                href="#contact"
                onClick={(e) => jump(e, "contact")}
                className="inline-flex h-12 items-center rounded-full border border-ink/25 px-7 font-medium transition-colors hover:border-ink"
              >
                {t.hero.secondaryCta}
              </a>
            </Magnetic>
          </motion.div>

          <motion.p
            variants={fadeUp}
            custom={1.2}
            initial="hidden"
            animate={anim}
            className="mt-10 flex items-center gap-2.5 text-sm text-muted"
          >
            <span aria-hidden="true" className="relative flex size-2.5">
              <span className="absolute inset-0 rotate-45 bg-amber" />
            </span>
            {t.hero.location}
          </motion.p>
        </motion.div>

        {/* ---------- the stitched star in its hoop ---------- */}
        <motion.div
          style={{ y: reduce ? 0 : starY, rotate: reduce ? 0 : starRotate }}
          className="pointer-events-none absolute -end-24 top-24 w-[min(78vw,22rem)] opacity-35 sm:opacity-50 md:pointer-events-auto md:relative md:end-auto md:top-auto md:w-full md:max-w-[34rem] md:justify-self-end md:opacity-100"
        >
          <div className="relative aspect-square">
            {/* embroidery hoop */}
            <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden="true" fill="none">
              {/* rotated with a plain SVG transform so the ring is drawn from 12 o'clock */}
              <g transform="rotate(-90 100 100)">
                <motion.circle
                  cx="100" cy="100" r="96"
                  stroke="var(--line)" strokeWidth="1.2"
                  initial={{ pathLength: reduce ? 1 : 0 }}
                  animate={{ pathLength: play || reduce ? 1 : 0 }}
                  transition={{ duration: 1.8, ease: [0.65, 0, 0.35, 1] }}
                />
              </g>
              <motion.circle
                cx="100" cy="100" r="92"
                stroke="var(--line)" strokeWidth="0.6" strokeDasharray="1.5 3"
                initial={{ opacity: 0 }}
                animate={{ opacity: play ? 1 : 0 }}
                transition={{ duration: 1, delay: 1.2 }}
              />
              {/* hoop screw */}
              <motion.rect
                x="94" y="-1" width="12" height="7" rx="2"
                fill="var(--thread-amber)"
                initial={{ opacity: 0 }}
                animate={{ opacity: play ? 0.9 : 0 }}
                transition={{ duration: 0.6, delay: 1.6 }}
              />
            </svg>
            <div className="absolute inset-[10%]">
              <Stitches
                cols={star.size}
                rows={star.size}
                draw="mount"
                play={play}
                weight={0.2}
                label={t.hero.motifLabel}
                className="size-full"
                layers={[
                  { cells: star.heart, color: "var(--thread-red)", delay: 0.2, duration: 0.6 },
                  { cells: star.inner, color: "var(--thread-amber)", delay: 0.45, duration: 1.5 },
                  { cells: star.rays, color: "var(--thread-red)", opacity: 0.75, delay: 0.9, duration: 1 },
                  { cells: star.outer, color: "var(--thread-red)", delay: 0.6, duration: 2.3 },
                  { cells: star.seeds, color: "var(--thread-amber)", delay: 2.2, duration: 0.6 },
                ]}
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* the hem along the bottom of the hero */}
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-6"
        style={{ y: reduce ? 0 : hemY }}
        initial={{ opacity: 0 }}
        animate={{ opacity: play ? 0.9 : 0 }}
        transition={{ duration: 1.2, delay: 1.3 }}
      >
        <HemBand cell={3} />
      </motion.div>
    </section>
  );
}
