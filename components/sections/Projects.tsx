"use client";

import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import RollText from "@/components/ui/RollText";
import SplitReveal from "@/components/ui/SplitReveal";
import ToolIcon from "@/components/ui/ToolIcon";
import type { Project, ToolKey } from "@/data/types";
import { useFinePointer } from "@/lib/hooks";

const ease = [0.16, 1, 0.3, 1] as const;
const pad = (n: number) => String(n).padStart(2, "0");
const hasLink = (href: string) => Boolean(href) && href !== "#";

/** Bento spans for the four cards: big · small / small · big. */
const SPANS = [
  "lg:col-span-7",
  "lg:col-span-5",
  "lg:col-span-5",
  "lg:col-span-7",
];

/**
 * Selected work as a bento showcase. Each card is a large browser window
 * showing the top of the site at a clear size; hovering (or tapping) scrolls
 * the whole page inside the window, top to bottom. Cards tilt toward the
 * pointer with a soft gold light.
 */
export default function Projects() {
  const { t } = useLanguage();
  const w = t.work;
  const items = t.projects;

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="cv-auto surface-light section-y relative overflow-hidden bg-vanilla text-navy"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 start-[-10%] size-[40rem] rounded-full bg-[radial-gradient(circle,rgb(245_197_66/0.22),transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[-12rem] end-[-8%] size-[36rem] rounded-full bg-[radial-gradient(circle,rgb(20_33_61/0.08),transparent_65%)]"
      />

      <div className="container-x relative">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="eyebrow text-ochre"
            >
              {w.eyebrow}
            </motion.p>
            <h2 id="projects-title" className="title mt-4">
              <SplitReveal text={w.titleA} />
              <br />
              <SplitReveal
                text={w.titleB}
                className="text-ochre"
                delay={0.15}
              />
            </h2>
          </div>
          <a
            href={w.allProjectsHref}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex h-11 items-center gap-2 rounded-full border border-navy/20 px-5 text-sm font-bold transition-colors hover:border-navy hover:bg-navy hover:text-vanilla"
          >
            <RollText>{w.allProjects}</RollText>
            <svg
              viewBox="0 0 24 24"
              className="size-4 rtl:-scale-x-100"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path
                d="M7 17L17 7M8 7h9v9"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </a>
        </div>

        <ul className="mt-10 grid gap-5 lg:grid-cols-12 lg:gap-6">
          {items.map((p, i) => (
            <li key={p.id} className={SPANS[i % SPANS.length]}>
              <ProjectCard project={p} index={i} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function ProjectCard({
  project: p,
  index,
}: {
  project: Project;
  index: number;
}) {
  const { t } = useLanguage();
  const w = t.work;
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const [active, setActive] = useState(false);

  // tilt + light toward the pointer
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const rotY = useSpring(useTransform(px, [0, 1], [-5, 5]), {
    stiffness: 160,
    damping: 20,
  });
  const rotX = useSpring(useTransform(py, [0, 1], [4, -4]), {
    stiffness: 160,
    damping: 20,
  });
  const lx = useTransform(px, (v) => `${v * 100}%`);
  const ly = useTransform(py, (v) => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(520px circle at ${lx} ${ly}, rgb(245 197 66 / 0.16), transparent 60%)`;

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 1, ease, delay: (index % 2) * 0.12 }}
      className="h-full [perspective:1400px]"
    >
      <motion.div
        onPointerEnter={() => fine && setActive(true)}
        onPointerMove={onMove}
        onPointerLeave={() => {
          setActive(false);
          px.set(0.5);
          py.set(0.5);
        }}
        style={
          reduce
            ? undefined
            : { rotateX: rotX, rotateY: rotY, transformStyle: "preserve-3d" }
        }
        className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-navy/8 bg-paper p-3 shadow-[0_30px_60px_-45px_rgb(10_26_49/0.55)] transition-shadow duration-500 hover:shadow-[0_40px_70px_-40px_rgb(10_26_49/0.6)] sm:p-4"
      >
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: light }}
        />

        {/* the browser window */}
        <div className="relative overflow-hidden rounded-[1.2rem] bg-navy">
          <div className="flex items-center gap-1.5 px-3.5 py-2.5" dir="ltr">
            <span className="size-2.5 rounded-full bg-gold" />
            <span className="size-2.5 rounded-full bg-vanilla/30" />
            <span className="size-2.5 rounded-full bg-vanilla/30" />
            <span className="ms-3 flex min-w-0 flex-1 items-center gap-2 truncate rounded-md bg-midnight/60 px-3 py-1 font-mono text-[0.68rem] text-vanilla/60">
              <svg
                viewBox="0 0 24 24"
                className="size-3 shrink-0"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <rect x="5" y="11" width="14" height="9" rx="2" />
                <path d="M8 11V8a4 4 0 018 0v3" />
              </svg>
              {p.domain}
            </span>
          </div>
          <ScrollShot
            project={p}
            active={active}
            onToggle={() => !fine && setActive((v) => !v)}
          />
        </div>

        {/* what it is */}
        <div className="relative z-20 flex flex-1 flex-col px-1.5 pb-1 pt-5 sm:px-2">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="flex items-center gap-2.5 text-xs font-semibold">
                <span className="font-mono text-ochre" dir="ltr">
                  {pad(index + 1)}
                </span>
                <span className="h-px w-6 bg-navy/20" />
                <span className="text-sage">{p.kind}</span>
              </p>
              <h3 className="mt-2 text-[clamp(1.3rem,2vw,1.65rem)] tracking-[-0.03em]">
                {p.title}
              </h3>
            </div>
            <Actions project={p} />
          </div>

          <p className="mt-3 text-sm leading-relaxed text-sage">
            {p.description}
          </p>

          {p.highlights && (
            <ul className="mt-4 space-y-1.5 text-[0.82rem]">
              {p.highlights.map((h) => (
                <li key={h} className="flex gap-2">
                  <svg
                    viewBox="0 0 24 24"
                    className="mt-0.5 size-3.5 shrink-0 text-ochre"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {h}
                </li>
              ))}
            </ul>
          )}

          {/* tools, with their logos where there is one */}
          <div className="mt-auto pt-5">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-sage/80">
              {w.labels.tools}
            </p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {p.tech.map((name) => {
                const key = TECH_ICON[name.toLowerCase()];
                return (
                  <li
                    key={name}
                    className="flex items-center gap-1.5 rounded-full border border-navy/10 bg-vanilla px-2.5 py-1 text-[0.72rem] font-semibold"
                  >
                    {key && <ToolIcon name={key} className="size-3.5" />}
                    {name}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}

/** Tech names (as written in the data) → their logo. */
const TECH_ICON: Record<string, ToolKey> = {
  react: "react",
  "next.js": "next",
  nestjs: "nestjs",
  prisma: "prisma",
  postgresql: "postgresql",
  "tailwind css": "tailwind",
  mongodb: "mongodb",
  render: "render",
  swiper: "swiper",
  typescript: "typescript",
  javascript: "javascript",
  "node.js": "node",
  axios: "axios",
  vercel: "vercel",
  "framer motion": "framer",
  gsap: "gsap",
  figma: "figma",
};

function Actions({ project: p }: { project: Project }) {
  const { t } = useLanguage();
  const w = t.work;
  return (
    <div className="flex shrink-0 items-center gap-2">
      {hasLink(p.href) && (
        <a
          href={p.href}
          target="_blank"
          rel="noreferrer"
          aria-label={`${w.labels.live}: ${p.title}`}
          className="grid size-11 place-items-center rounded-full border border-navy/15 transition-colors hover:border-navy hover:bg-vanilla"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" />
          </svg>
        </a>
      )}
      <Link
        href={`/work/${p.id}`}
        aria-label={`${w.viewCase}: ${p.title}`}
        className="grid size-12 place-items-center rounded-full bg-navy text-vanilla transition-all duration-500 group-hover:bg-gold group-hover:text-midnight"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-5 transition-transform duration-500 group-hover:rotate-45 rtl:-scale-x-100"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          aria-hidden="true"
        >
          <path
            d="M7 17L17 7M8 7h9v9"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </Link>
    </div>
  );
}

/**
 * The screenshot in its window, cropped to the top of the page. While the card
 * is active the full page scrolls through (slow and even); it glides back up
 * when the pointer leaves. Short pages zoom in a touch instead.
 */
function ScrollShot({
  project: p,
  active,
  onToggle,
}: {
  project: Project;
  active: boolean;
  onToggle: () => void;
}) {
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  // the window's own proportions (all windows share one height, widths differ)
  const boxRef = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState(0.6);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() =>
      setBox(el.clientHeight / Math.max(1, el.clientWidth)),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const travel = p.ratio > box ? (1 - box / p.ratio) * 100 : 0;
  const y = useMotionValue(0);
  const ctrl = useRef<ReturnType<typeof animate> | null>(null);

  useEffect(() => {
    ctrl.current?.stop();
    if (reduce || travel === 0) return;
    // ~3s for every screen-height of page, so long pages don't rush
    const screens = p.ratio / box - 1;
    ctrl.current = active
      ? animate(y, -travel, {
          duration: Math.min(14, 1.2 + screens * 3),
          ease: "linear",
        })
      : animate(y, 0, { duration: 1.1, ease: [0.65, 0, 0.35, 1] });
    return () => ctrl.current?.stop();
  }, [active, travel, reduce, p.ratio, box, y]);

  const yPct = useTransform(y, (v) => `${v}%`);

  return (
    <div
      ref={boxRef}
      className="relative h-[clamp(230px,27vw,390px)] overflow-hidden bg-white"
      onClick={onToggle}
    >
      <motion.div className="absolute inset-x-0 top-0" style={{ y: yPct }}>
        <motion.div
          animate={travel === 0 && active ? { scale: 1.05 } : { scale: 1 }}
          transition={{ duration: 1.2, ease }}
          style={{ transformOrigin: "50% 0%" }}
        >
          <Image
            src={p.image}
            alt={p.imageAlt}
            width={1200}
            height={Math.round(1200 * p.ratio)}
            sizes="(min-width: 1024px) 720px, 94vw"
            className="h-auto w-full"
          />
        </motion.div>
      </motion.div>

      {/* hint: tells the visitor the page can be explored */}
      {travel > 0 && (
        <span
          className={`pointer-events-none absolute bottom-3 end-3 flex items-center gap-1.5 rounded-full bg-midnight/80 px-3 py-1.5 text-[0.68rem] font-semibold text-vanilla backdrop-blur transition-opacity duration-300 ${active ? "opacity-0" : "opacity-100"}`}
        >
          <motion.svg
            viewBox="0 0 24 24"
            className="size-3.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            animate={reduce ? undefined : { y: [0, 3, 0] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          >
            <path
              d="M12 5v14m0 0l-5-5m5 5l5-5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </motion.svg>
          {fine ? t.work.scrollHint : t.work.scrollHintTouch}
        </span>
      )}
    </div>
  );
}
