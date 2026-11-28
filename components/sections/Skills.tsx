"use client";

import { AnimatePresence, animate, motion, useAnimationFrame, useInView, useMotionValue, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import SplitReveal from "@/components/ui/SplitReveal";
import ToolIcon, { brandColor } from "@/components/ui/ToolIcon";
import type { ToolKey } from "@/data/types";
import { useFinePointer } from "@/lib/hooks";

const CARD = 214; // px
const CARD_H = 196; // px
const GAP = 16;
const STEP = CARD + GAP;
const SPEED = 28; // px per second while drifting

type Filter = "all" | "frontend" | "design" | "tools";

/**
 * Skills, in the original layout: heading, text and buttons on one side, an
 * endless slider of cards on the other.
 * - Filter chips swap the cards (All / Front-end / Design & motion / Tools).
 * - Each card flips in 3D on hover (or tap) to show where the tool was really
 *   used — proof instead of a bare percentage.
 * - The slider drifts, can be dragged with momentum, and has arrow buttons.
 */
export default function Skills() {
  const { t, dir } = useLanguage();
  const { scrollTo } = useSmoothScroll();
  const s = t.skills;
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const sectionRef = useRef<HTMLElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "0px 0px -20% 0px" });
  const [filter, setFilter] = useState<Filter>("all");
  const items = s.items.filter((it) => filter === "all" || it.category === filter);

  const x = useMotionValue(0);
  const width = items.length * STEP; // one copy of the list
  // enough copies to always fill the viewport, even for a short filtered list
  const copies = Math.max(3, Math.ceil(1800 / width) + 1);
  const paused = useRef(false);
  const drag = useRef<{ start: number; from: number; last: number; t: number; v: number; moved: boolean } | null>(null);
  const momentum = useRef(0);
  const [dragging, setDragging] = useState(false);

  const wrap = (v: number) => {
    let n = v;
    while (n <= -width) n += width;
    while (n > 0) n -= width;
    return n;
  };

  // a new filter starts the row from the beginning
  useEffect(() => {
    x.set(0);
    momentum.current = 0;
  }, [filter, x]);

  useAnimationFrame((_, delta) => {
    if (drag.current) return;
    const dt = Math.min(delta, 64) / 1000;
    let v = x.get();
    if (Math.abs(momentum.current) > 1) {
      v += momentum.current * dt;
      momentum.current *= Math.pow(0.04, dt);
    } else if (!paused.current && !reduce) {
      v -= SPEED * dt;
    }
    x.set(wrap(v));
  });

  const nudge = (dirn: 1 | -1) => {
    momentum.current = 0;
    const from = x.get();
    const to = Math.round((from - dirn * STEP) / STEP) * STEP;
    paused.current = true;
    animate(x, to, {
      type: "spring",
      stiffness: 220,
      damping: 30,
      onUpdate: (v) => x.set(wrap(v)),
      onComplete: () => {
        paused.current = false;
      },
    });
  };

  const onDown = (e: React.PointerEvent) => {
    momentum.current = 0;
    drag.current = { start: e.clientX, from: x.get(), last: e.clientX, t: performance.now(), v: 0, moved: false };
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.start) > 6) {
      d.moved = true;
      setDragging(true);
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    }
    if (!d.moved) return;
    const now = performance.now();
    d.v = ((e.clientX - d.last) / Math.max(1, now - d.t)) * 1000;
    d.last = e.clientX;
    d.t = now;
    x.set(wrap(d.from + (e.clientX - d.start)));
  };
  const onUp = () => {
    if (drag.current?.moved) momentum.current = Math.max(-2400, Math.min(2400, drag.current.v));
    drag.current = null;
    setDragging(false);
  };

  const filters: Filter[] = ["all", "frontend", "design", "tools"];

  return (
    <section id="skills" ref={sectionRef} aria-labelledby="skills-title" className="surface-light section-y overflow-hidden bg-white text-navy">
      <div className="container-x grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="eyebrow text-ochre">
            {s.eyebrow}
          </motion.p>
          <SplitReveal as="h2" id="skills-title" text={s.title} className="title mt-4" />
          <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }} className="mt-5 text-sage">
            {s.body}
          </motion.p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("contact");
              }}
              className="group inline-flex h-11 items-center gap-2 rounded-full border border-gold px-5 text-sm font-bold text-ochre transition-colors hover:bg-gold hover:text-midnight"
            >
              {s.cta}
              <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <div className="ms-auto flex gap-2 lg:ms-0" dir="ltr">
              <button type="button" onClick={() => nudge(-1)} aria-label={s.prev} className="grid size-11 place-items-center rounded-full border border-navy/15 transition-colors hover:bg-navy hover:text-vanilla">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M19 12H5m6-6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <button type="button" onClick={() => nudge(1)} aria-label={s.next} className="grid size-11 place-items-center rounded-full bg-gold text-midnight transition-transform hover:scale-105">
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="min-w-0 lg:col-span-8">
          {/* filters */}
          <div role="group" aria-label={s.eyebrow} className="flex flex-wrap gap-2">
            {filters.map((f) => {
              const on = f === filter;
              const count = f === "all" ? s.items.length : s.items.filter((it) => it.category === f).length;
              return (
                <button
                  key={f}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f)}
                  className={`relative inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors ${on ? "text-midnight" : "border border-navy/12 text-navy/70 hover:border-navy/30 hover:text-navy"}`}
                >
                  {on && <motion.span layoutId="skills-filter" className="absolute inset-0 rounded-full bg-gold" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                  <span className="relative">{s.filters[f]}</span>
                  <span className={`relative grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.68rem] tabular-nums ${on ? "bg-midnight/15" : "bg-navy/8"}`} dir="ltr">
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* the slider */}
          <div
            className="relative mt-2 -mx-[clamp(1.25rem,4vw,2.5rem)] lg:mx-0"
            style={{ maskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent)" }}
            onPointerEnter={() => (paused.current = true)}
            onPointerLeave={() => {
              paused.current = false;
              onUp();
            }}
            onFocusCapture={() => (paused.current = true)}
            onBlurCapture={() => (paused.current = false)}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={filter}
                dir="ltr" /* the track always runs from the left edge (RTL would anchor it right and open a gap) */
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.div
                  dir="ltr"
                  className={`flex w-max touch-pan-y select-none py-6 ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
                  style={{ x, gap: GAP }}
                  onPointerDown={onDown}
                  onPointerMove={onMove}
                  onPointerUp={onUp}
                  onPointerCancel={onUp}
                >
                  {Array.from({ length: copies }, (_, copy) => (
                    <ul key={copy} dir={dir} className="flex" style={{ gap: GAP }} aria-hidden={copy > 0 || undefined}>
                      {items.map((item, i) => (
                        <SkillCard key={`${copy}-${item.name}`} {...item} usedFor={s.usedFor} show={inView} delay={(i % 6) * 0.08} canHover={fine} blockFlip={dragging} />
                      ))}
                    </ul>
                  ))}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>

          <p className="mt-1 flex items-center gap-2 text-xs text-sage">
            <svg viewBox="0 0 24 24" className="size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M4 12a8 8 0 0114-5.3M20 12a8 8 0 01-14 5.3M18 3v4h-4M6 21v-4h4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {fine ? s.flipHint : s.flipHintTouch}
          </p>
        </div>
      </div>
    </section>
  );
}

function SkillCard({
  icon,
  name,
  area,
  level,
  use,
  usedFor,
  show,
  delay,
  canHover,
  blockFlip,
}: {
  icon: ToolKey;
  name: string;
  area: string;
  level: number;
  use: string;
  usedFor: string;
  show: boolean;
  delay: number;
  canHover: boolean;
  blockFlip: boolean;
}) {
  const reduce = useReducedMotion();
  const color = brandColor(icon);
  const [n, setN] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!show) return;
    if (reduce) {
      const id = requestAnimationFrame(() => setN(level));
      return () => cancelAnimationFrame(id);
    }
    const c = animate(0, level, { duration: 1.4, delay: delay + 0.3, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [show, level, delay, reduce]);

  const face = "absolute inset-0 rounded-[1.25rem] [backface-visibility:hidden]";

  return (
    <li className="shrink-0 [perspective:900px]" style={{ width: CARD, height: CARD_H }}>
      <motion.button
        type="button"
        aria-pressed={flipped}
        aria-label={`${name}, ${area}. ${usedFor}: ${use}`}
        className="relative size-full text-start [transform-style:preserve-3d] focus-visible:outline-none"
        animate={{ rotateY: flipped ? 180 : 0 }}
        transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 140, damping: 18 }}
        onPointerEnter={() => canHover && !blockFlip && setFlipped(true)}
        onPointerLeave={() => canHover && setFlipped(false)}
        onClick={() => !canHover && !blockFlip && setFlipped((f) => !f)}
        onFocus={() => setFlipped(true)}
        onBlur={() => setFlipped(false)}
      >
        {/* front: logo, name, level */}
        <span className={`${face} flex flex-col border border-navy/8 bg-white p-5 shadow-[0_2px_4px_rgb(10_26_49/0.04),0_18px_36px_-24px_rgb(10_26_49/0.3)]`}>
          <span className="grid size-12 place-items-center rounded-xl" style={{ background: color ? `${color}1f` : "var(--gold-soft)" }}>
            <ToolIcon name={icon} className="size-6" color={color ?? "var(--navy)"} />
          </span>
          <span className="mt-5 block font-bold leading-tight">{name}</span>
          <span className="mt-0.5 block text-xs text-sage" dir="auto">
            {area}
          </span>
          <span className="mt-auto flex items-center gap-3">
            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-gold-soft">
              <motion.span
                className="block h-full origin-left rounded-full bg-gold"
                initial={{ scaleX: 0 }}
                animate={show ? { scaleX: level / 100 } : undefined}
                transition={{ duration: 1.4, delay: delay + 0.3, ease: [0.16, 1, 0.3, 1] }}
              />
            </span>
            <span className="w-9 text-end text-xs font-bold tabular-nums">{n}%</span>
          </span>
        </span>

        {/* back: where it was really used */}
        <span className={`${face} flex flex-col overflow-hidden bg-navy p-5 text-vanilla [transform:rotateY(180deg)]`}>
          <span aria-hidden="true" className="absolute -right-6 -top-6 opacity-[0.08]">
            <ToolIcon name={icon} className="size-28" color="var(--vanilla)" />
          </span>
          <span className="relative flex items-center gap-2">
            <ToolIcon name={icon} className="size-4" color={color ?? "var(--vanilla)"} />
            <span className="text-sm font-bold">{name}</span>
          </span>
          <span className="eyebrow relative mt-4 text-[0.62rem] text-gold">{usedFor}</span>
          <span className="relative mt-1.5 text-[0.85rem] leading-snug text-vanilla/90" dir="auto">
            {use}
          </span>
        </span>
      </motion.button>
    </li>
  );
}
