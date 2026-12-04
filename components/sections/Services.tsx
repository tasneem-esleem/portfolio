"use client";

import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { MARK } from "@/components/ui/Logo";
import SplitReveal from "@/components/ui/SplitReveal";

const ease = [0.16, 1, 0.3, 1] as const;
const SLIDE_MS = 7000;
const SLUGS = ["build", "design-to-code", "launch", "redesign"];

const ICONS = {
  code: <path d="M8 8l-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  pen: <path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3" />,
  chart: <path d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  refresh: <path d="M20 12a8 8 0 11-2.3-5.7M20 4v5h-5" />,
};

/**
 * Services as a guided tour: four services in a list (one open at a time,
 * with what you get), and beside it a browser window playing a small live
 * scene that *shows* that service. The tour advances on its own, pauses on
 * hover / focus, never autoplays under reduced motion, and the list works as
 * keyboard tabs (arrow keys).
 */
export default function Services() {
  const { t } = useLanguage();
  const { scrollTo } = useSmoothScroll();
  const s = t.services;
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);
  const [near, setNear] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  // only run the tour while the section is on screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // the screen's animations only run while it's (nearly) on screen; off screen it shows a still frame
  useEffect(() => {
    const el = panelRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: "200px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const still = !!reduce || !near;

  useEffect(() => {
    if (paused || reduce || !visible) return;
    const id = window.setTimeout(() => setActive((i) => (i + 1) % s.items.length), SLIDE_MS);
    return () => clearTimeout(id);
  }, [active, paused, reduce, visible, s.items.length]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const n = s.items.length;
    let next = -1;
    if (e.key === "ArrowDown" || e.key === "ArrowRight") next = (i + 1) % n;
    if (e.key === "ArrowUp" || e.key === "ArrowLeft") next = (i - 1 + n) % n;
    if (next < 0) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="services" ref={sectionRef} aria-labelledby="services-title" className="cv-auto surface-light section-y overflow-x-clip bg-sand text-navy">
      <div className="container-x">
        <div className="grid items-end gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="eyebrow text-ochre">
              {s.eyebrow}
            </motion.p>
            <SplitReveal as="h2" id="services-title" text={s.title} className="title mt-4 max-w-[20ch]" />
          </div>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="max-w-[44ch] text-sage lg:col-span-5 lg:justify-self-end"
          >
            {s.intro}
          </motion.p>
        </div>

        <div
          className="mt-10 grid gap-6 lg:grid-cols-12 lg:gap-8"
          onPointerEnter={() => setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {/* ---------- the list ---------- */}
          <div role="tablist" aria-orientation="vertical" aria-label={s.eyebrow} className="flex flex-col gap-3 lg:col-span-5">
            {s.items.map((item, i) => {
              const on = i === active;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                  transition={{ duration: 0.8, ease, delay: i * 0.08 }}
                  className={`relative overflow-hidden rounded-2xl transition-colors duration-500 ${on ? "bg-paper shadow-[0_24px_40px_-28px_rgb(10_26_49/0.45)]" : "bg-paper/40 hover:bg-paper/70"}`}
                >
                  <button
                    ref={(el) => {
                      tabs.current[i] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`svc-tab-${i}`}
                    aria-selected={on}
                    aria-controls="svc-panel"
                    tabIndex={on ? 0 : -1}
                    onClick={() => setActive(i)}
                    onKeyDown={(e) => onKey(e, i)}
                    className="flex w-full items-center gap-4 p-4 text-start sm:p-5"
                  >
                    <span className={`grid size-11 shrink-0 place-items-center rounded-xl transition-colors duration-500 ${on ? "bg-gold text-midnight" : "bg-navy text-vanilla"}`}>
                      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        {ICONS[item.icon]}
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold tracking-tight">{item.title}</span>
                      <span className="block text-sm text-sage">{item.tagline}</span>
                    </span>
                    <motion.svg
                      viewBox="0 0 24 24"
                      className="size-5 shrink-0 text-navy/50"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      aria-hidden="true"
                      animate={{ rotate: on ? 45 : 0 }}
                      transition={{ duration: 0.4 }}
                    >
                      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
                    </motion.svg>
                  </button>

                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        key="body"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-5 sm:px-5">
                          <p className="text-[0.95rem] leading-relaxed text-navy/80">{item.body}</p>
                          <p className="eyebrow mt-4 text-[0.7rem] text-ochre">{s.deliverablesLabel}</p>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {item.deliverables.map((d, k) => (
                              <motion.span
                                key={d}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, delay: 0.15 + k * 0.06 }}
                                className="inline-flex items-center gap-1.5 rounded-full border border-navy/10 bg-vanilla px-3 py-1 text-xs font-medium"
                              >
                                <svg viewBox="0 0 24 24" className="size-3.5 text-ochre" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
                                  <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                {d}
                              </motion.span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* time until the tour moves on */}
                  {on && !reduce && (
                    <motion.span
                      key={`${active}-${paused}`}
                      aria-hidden="true"
                      className="absolute bottom-0 start-0 h-[3px] bg-gold"
                      initial={{ width: paused ? "100%" : "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ duration: paused ? 0 : SLIDE_MS / 1000, ease: "linear" }}
                    />
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* ---------- the live screen ---------- */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            transition={{ duration: 1, ease }}
            className="relative order-first lg:order-none lg:col-span-7"
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -inset-y-10 bg-[radial-gradient(closest-side,rgb(245_197_66/0.3),transparent)] lg:-inset-10" />
            <div
              ref={panelRef}
              id="svc-panel"
              role="tabpanel"
              aria-labelledby={`svc-tab-${active}`}
              className="relative overflow-hidden rounded-[1.75rem] bg-navy p-2.5 shadow-[0_40px_70px_-40px_rgb(10_26_49/0.7)] lg:sticky lg:top-[calc(var(--nav-h)+1rem)]"
            >
              {/* browser tabs, one per service (they switch the tour too) */}
              <div className="flex items-end gap-1 ps-2" dir="ltr">
                <span className="flex gap-1.5 pb-3 pe-2" aria-hidden="true">
                  <span className="size-2.5 rounded-full bg-gold" />
                  <span className="size-2.5 rounded-full bg-vanilla/30" />
                  <span className="size-2.5 rounded-full bg-vanilla/30" />
                </span>
                {s.items.map((item, i) => (
                  <button
                    key={item.title}
                    type="button"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={() => setActive(i)}
                    className={`relative flex min-w-0 items-center gap-1.5 rounded-t-xl px-3 py-2 text-[0.68rem] font-semibold transition-colors duration-300 ${
                      i === active ? "bg-paper text-navy" : "text-vanilla/55 hover:bg-navy-soft hover:text-vanilla"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className={`size-3.5 shrink-0 ${i === active ? "text-ochre" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      {ICONS[item.icon]}
                    </svg>
                    <span className="hidden truncate sm:inline">{SLUGS[i]}</span>
                  </button>
                ))}
              </div>

              {/* address bar: the url types itself on every switch */}
              <div className="flex items-center gap-2.5 rounded-tr-[1rem] border-b border-navy/10 bg-paper px-3 py-2" dir="ltr">
                <svg viewBox="0 0 24 24" className="size-3.5 text-navy/40" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M20 12a8 8 0 11-2.3-5.7M20 4v5h-5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-vanilla px-3 py-1 font-mono text-[0.7rem] text-navy/70">
                  <svg viewBox="0 0 24 24" className="size-3 shrink-0 text-[#1f7a4d]" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <rect x="5" y="11" width="14" height="9" rx="2" />
                    <path d="M8 11V8a4 4 0 018 0v3" />
                  </svg>
                  <span className="truncate">
                    tasneem.dev/
                    <motion.span
                      key={active}
                      className="inline-block align-bottom font-bold text-navy"
                      initial={reduce ? false : { clipPath: "inset(0 100% 0 0)" }}
                      animate={{ clipPath: "inset(0 0% 0 0)" }}
                      transition={{ duration: 0.5, ease: "linear" }}
                    >
                      {SLUGS[active]}
                    </motion.span>
                  </span>
                </span>
              </div>

              <div className="relative aspect-[16/11] overflow-hidden rounded-b-[1.2rem] bg-paper" dir="ltr">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active}
                    className="absolute inset-0"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.4, ease }}
                  >
                    {active === 0 && <DevScene key={String(still)} still={still} />}
                    {active === 1 && <DesignScene key={String(still)} still={still} />}
                    {active === 2 && <LandingScene key={String(still)} still={still} />}
                    {active === 3 && <RedesignScene key={String(still)} still={still} />}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-10 flex flex-wrap items-center justify-center gap-4 text-center"
        >
          <p className="text-sage">{s.ctaNote}</p>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("contact");
            }}
            className="group inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-bold text-vanilla transition-colors hover:bg-gold hover:text-midnight"
          >
            {s.cta}
            <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </motion.div>
      </div>
    </section>
  );
}

/* ========================================================================== */
/* Scenes. Each plays on its own; the compare + landing screens hand control  */
/* to the visitor's pointer while it's over them. `still` = finished frame.   */
/* ========================================================================== */

const LOOP = 6; // seconds

/** A small floating hint at the top of a screen. */
function Hint({ children, show }: { children: React.ReactNode; show: boolean }) {
  return (
    <motion.span
      className="pointer-events-none absolute left-1/2 top-[4%] z-20 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-midnight/85 px-3 py-1.5 text-[0.65rem] font-semibold text-vanilla shadow-lg backdrop-blur"
      animate={{ opacity: show ? 1 : 0, y: show ? 0 : -6 }}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.span>
  );
}

/* ---------------------------------- 1 · code --------------------------------- */

type Tok = [text: string, cls: string];
const TAG = "text-[#8fa3c9]";
const COMP = "text-gold";
const ATTR = "text-[#9fd8b5]";
const STR = "text-[#f6b98a]";
const TXT = "text-vanilla";

/** The component being written, token by token (colours like a real editor). */
const CODE: Tok[][] = [
  [["<", TAG], ["Card", COMP], [">", TAG]],
  [["  <", TAG], ["Avatar", COMP], [" src", ATTR], ["=", TAG], ['"me.png"', STR], [" />", TAG]],
  [["  <", TAG], ["Title", COMP], [">", TAG], ["Hello there", TXT], ["</", TAG], ["Title", COMP], [">", TAG]],
  [["  <", TAG], ["Text", COMP], [" lines", ATTR], ["={", TAG], ["2", STR], ["} />", TAG]],
  [["  <", TAG], ["Button", COMP], [">", TAG], ["Hire me", TXT], ["</", TAG], ["Button", COMP], [">", TAG]],
  [["</", TAG], ["Card", COMP], [">", TAG]],
];
const LINE_LEN = CODE.map((l) => l.reduce((n, [t]) => n + t.length, 0));
const LINE_END = LINE_LEN.map((_, i) => LINE_LEN.slice(0, i + 1).reduce((a, b) => a + b, 0));
const TOTAL = LINE_END[LINE_END.length - 1];
const TICK_MS = 38;
const HOLD_TICKS = 55; // ~2s on the finished card before it starts over

/** 1. Front-end development: the code types itself and the preview builds as each line lands. */
function DevScene({ still }: { still: boolean }) {
  const { t } = useLanguage();
  const [n, setN] = useState(still ? TOTAL : 0);

  useEffect(() => {
    if (still) return;
    const id = window.setInterval(() => setN((v) => (v >= TOTAL + HOLD_TICKS ? 0 : v + 1)), TICK_MS);
    return () => clearInterval(id);
  }, [still]);

  const typed = still ? TOTAL : Math.min(n, TOTAL);
  const done = LINE_END.filter((e) => typed >= e).length; // finished lines
  const has = (line: number) => done > line;
  const pop = { initial: { opacity: 0, y: 8, scale: 0.96 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { duration: 0.35, ease } };

  return (
    <div className="grid h-full grid-cols-[1.12fr_1fr]">
      {/* editor */}
      <div className="flex min-w-0 flex-col bg-codebg">
        <div className="flex items-center gap-2 border-b border-vanilla/10 px-[5%] py-[2.6%] font-mono text-[0.62rem] text-vanilla/70">
          <span className="rounded-t-md border-b-2 border-gold pb-0.5 text-vanilla">Card.tsx</span>
          <span className="text-vanilla/35">styles.css</span>
        </div>
        <div className="flex flex-1 gap-[4%] overflow-hidden p-[5%] font-mono text-[clamp(0.5rem,0.95vw,0.74rem)] leading-[2.1]">
          <div className="select-none text-end text-vanilla/25" aria-hidden="true">
            {CODE.map((_, i) => (
              <div key={i}>{i + 1}</div>
            ))}
          </div>
          <div className="min-w-0">
            {CODE.map((line, i) => {
              const start = i === 0 ? 0 : LINE_END[i - 1];
              let left = Math.max(0, Math.min(typed - start, LINE_LEN[i]));
              const caretHere = !still && (typed < TOTAL ? typed >= start && typed < LINE_END[i] + (i === CODE.length - 1 ? 1 : 0) : i === CODE.length - 1);
              return (
                <div key={i} className="whitespace-pre">
                  {line.map(([text, cls], k) => {
                    const part = text.slice(0, Math.max(0, left));
                    left -= text.length;
                    return part ? (
                      <span key={k} className={cls}>
                        {part}
                      </span>
                    ) : null;
                  })}
                  {caretHere && <span className="caret ms-px inline-block h-[1.1em] w-[2px] translate-y-[0.2em] bg-gold" />}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* live preview */}
      <div className="relative flex flex-col bg-[radial-gradient(circle_at_30%_20%,#fff,var(--vanilla))]">
        <div className="flex items-center justify-between border-b border-navy/10 px-[6%] py-[2.6%] font-mono text-[0.6rem] text-navy/55">
          <span>localhost:3000</span>
          <AnimatePresence mode="wait">
            <motion.span
              key={done}
              className="flex items-center gap-1 font-sans font-semibold text-[#1f7a4d]"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: [0, 1, 1, 0.55] }}
              transition={{ duration: 1.2, times: [0, 0.15, 0.7, 1] }}
            >
              <span className="size-1.5 rounded-full bg-mint" />
              {t.services.demo.compiled}
            </motion.span>
          </AnimatePresence>
        </div>
        <div className="grid flex-1 place-items-center p-[7%]">
          {has(0) && (
            <motion.div {...pop} className="w-full max-w-[88%] rounded-2xl bg-white p-[9%] shadow-[0_20px_40px_-24px_rgb(10_26_49/0.45)]">
              {has(1) && <motion.div {...pop} className="aspect-square w-[22%] min-w-7 rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffe39a,#f5c542_60%,#c99a1e)]" />}
              {has(2) && (
                <motion.p {...pop} className="mt-[7%] text-[clamp(0.7rem,1.35vw,1.02rem)] font-extrabold text-navy">
                  Hello there
                </motion.p>
              )}
              {has(3) && (
                <motion.div {...pop}>
                  <div className="mt-[5%] h-[0.42rem] w-full rounded-full bg-navy/10" />
                  <div className="mt-[4%] h-[0.42rem] w-2/3 rounded-full bg-navy/10" />
                </motion.div>
              )}
              {has(4) && (
                <motion.span {...pop} className="mt-[8%] inline-block rounded-lg bg-gold px-[9%] py-[4%] text-[clamp(0.55rem,1vw,0.76rem)] font-bold text-midnight">
                  Hire me
                </motion.span>
              )}
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ compare (2 + 4) ------------------------------ */

/**
 * One value (percent from the left) drives both the reveal and its handle, so
 * they never drift apart. It sweeps on its own; while the pointer is over the
 * screen the handle follows it instead, and the loop picks up from there when
 * the pointer leaves.
 */
function useSweep(still: boolean, from: number, to: number, rest: number) {
  const v = useMotionValue(still ? rest : from);
  const [live, setLive] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (still) {
      v.set(rest);
      return;
    }
    if (live) return;
    let ctrl = animate(v, from, { duration: 0.7, ease });
    let stopped = false;
    ctrl.then(() => {
      if (stopped) return;
      ctrl = animate(v, [from, to, to, from, from], { duration: LOOP, times: [0, 0.42, 0.55, 0.95, 1], repeat: Infinity, ease: [0.65, 0, 0.35, 1] });
    });
    return () => {
      stopped = true;
      ctrl.stop();
    };
  }, [still, live, from, to, rest, v]);

  const follow = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    v.set(Math.min(97, Math.max(3, ((e.clientX - r.left) / r.width) * 100)));
  };

  const bind = still
    ? {}
    : {
        onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
          setLive(true);
          setTouched(true);
          follow(e);
        },
        onPointerMove: follow,
        onPointerLeave: () => setLive(false),
      };

  const clip = useTransform(v, (x) => `inset(0 ${100 - x}% 0 0)`);
  const left = useTransform(v, (x) => `${x}%`);
  return { clip, left, bind, live, touched };
}

/** The draggable-looking divider between the two versions. */
function Handle({ left, live }: { left: MotionValue<string>; live: boolean }) {
  return (
    <motion.div className="pointer-events-none absolute inset-y-0 z-10 w-0.5 -translate-x-1/2 bg-gold shadow-[0_0_14px_rgb(245_197_66/0.7)]" style={{ left }}>
      <motion.span
        className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-midnight shadow-lg ring-4 ring-gold/25"
        animate={{ scale: live ? 1.15 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18 }}
      >
        <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </motion.span>
    </motion.div>
  );
}

/** One page of the design-to-code scene: grey wireframe, or the finished coded version. */
function DesignPage({ wire, labels }: { wire: boolean; labels: { design: string; code: string } }) {
  return (
    <div className={`absolute inset-0 p-[5%] ${wire ? "bg-[#eceef2] bg-[radial-gradient(#cfd4dc_1px,transparent_1px)] bg-[length:14px_14px]" : "bg-vanilla"}`}>
      <div className={`flex items-center justify-between rounded-lg px-[4%] py-[2.5%] ${wire ? "border border-dashed border-[#a6aebb]" : "bg-navy"}`}>
        <div className={`h-[0.55rem] w-[18%] rounded ${wire ? "bg-[#c7ccd5]" : "bg-gold"}`} />
        <div className="flex w-[40%] justify-end gap-[6%]">
          {[0, 1, 2].map((k) => (
            <div key={k} className={`h-[0.4rem] w-[22%] rounded ${wire ? "bg-[#c7ccd5]" : "bg-vanilla/60"}`} />
          ))}
        </div>
      </div>
      <div className="mt-[6%] grid grid-cols-2 gap-[6%]">
        <div>
          <div className={`h-[0.9rem] w-[90%] rounded ${wire ? "bg-[#c7ccd5]" : "bg-navy"}`} />
          <div className={`mt-[6%] h-[0.9rem] w-[70%] rounded ${wire ? "bg-[#c7ccd5]" : "bg-navy"}`} />
          <div className={`mt-[10%] h-[0.45rem] w-full rounded ${wire ? "bg-[#d7dbe2]" : "bg-navy/25"}`} />
          <div className={`mt-[5%] h-[0.45rem] w-4/5 rounded ${wire ? "bg-[#d7dbe2]" : "bg-navy/25"}`} />
          <div className={`mt-[12%] inline-block h-[1.4rem] w-[45%] rounded-lg ${wire ? "border border-dashed border-[#a6aebb]" : "bg-gold"}`} />
        </div>
        <div
          className={`aspect-[4/3] rounded-xl ${wire ? "border border-dashed border-[#a6aebb] bg-[linear-gradient(135deg,transparent_49%,#c7ccd5_50%,transparent_51%),linear-gradient(45deg,transparent_49%,#c7ccd5_50%,transparent_51%)]" : "bg-[radial-gradient(circle_at_30%_30%,#ffe39a,#f5c542_55%,#c99a1e)]"}`}
        />
      </div>
      <div className="mt-[6%] grid grid-cols-3 gap-[4%]">
        {[0, 1, 2].map((k) => (
          <div key={k} className={`h-[2.2rem] rounded-lg ${wire ? "border border-dashed border-[#a6aebb]" : "bg-white shadow-sm"}`} />
        ))}
      </div>
      {wire && (
        // a selection box, like in a design tool
        <div className="absolute left-[4%] top-[3.5%] h-[13%] w-[92%] border border-[#3b82f6]">
          {[
            "-left-1 -top-1",
            "-right-1 -top-1",
            "-bottom-1 -left-1",
            "-bottom-1 -right-1",
          ].map((pos) => (
            <span key={pos} className={`absolute size-2 border border-[#3b82f6] bg-white ${pos}`} />
          ))}
        </div>
      )}
      <span className={`absolute bottom-[4%] ${wire ? "right-[4%] bg-[#a6aebb]" : "left-[4%] bg-gold text-midnight"} rounded-md px-2 py-0.5 text-[0.6rem] font-bold text-white`}>
        {wire ? labels.design : labels.code}
      </span>
    </div>
  );
}

/** 2. Design to code: a wireframe; the handle sweeps (or follows the pointer) revealing the coded page. */
function DesignScene({ still }: { still: boolean }) {
  const { t } = useLanguage();
  const d = t.services.demo;
  const { clip, left, bind, live, touched } = useSweep(still, 8, 92, 55);

  return (
    <div className="relative h-full cursor-ew-resize touch-pan-y" {...bind}>
      <DesignPage wire labels={d} />
      <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
        <DesignPage wire={false} labels={d} />
      </motion.div>
      <Handle left={left} live={live} />
      <Hint show={!still && !touched}>
        <svg viewBox="0 0 24 24" className="size-3 text-gold" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {d.compareHint}
      </Hint>
    </div>
  );
}

/** 4. Redesign: before/after; same handle, same pointer control. */
function RedesignScene({ still }: { still: boolean }) {
  const { t } = useLanguage();
  const d = t.services.demo;
  const { clip, left, bind, live, touched } = useSweep(still, 78, 22, 50);

  return (
    <div className="relative h-full cursor-ew-resize touch-pan-y" {...bind}>
      {/* after (modern) */}
      <div className="absolute inset-0 bg-navy p-[6%] text-vanilla">
        <div className="flex items-center justify-between">
          <div className="h-[0.55rem] w-[16%] rounded bg-gold" />
          <div className="rounded-lg bg-gold px-3 py-1 text-[0.6rem] font-bold text-midnight">Contact</div>
        </div>
        <p className="mt-[9%] max-w-[65%] text-[clamp(0.95rem,2vw,1.5rem)] font-extrabold leading-tight tracking-tight" dir="auto">
          {d.newSite}
        </p>
        <div className="mt-[7%] grid grid-cols-3 gap-[4%]">
          {[0, 1, 2].map((k) => (
            <div key={k} className="rounded-xl bg-navy-soft p-[10%]">
              <div className="size-4 rounded-md bg-gold" />
              <div className="mt-[18%] h-[0.4rem] w-full rounded bg-vanilla/30" />
              <div className="mt-[10%] h-[0.4rem] w-2/3 rounded bg-vanilla/20" />
            </div>
          ))}
        </div>
        <span className="absolute bottom-[5%] right-[5%] rounded-md bg-gold px-2 py-0.5 text-[0.6rem] font-bold text-midnight">{d.after}</span>
      </div>

      {/* before (dated), revealed from the left */}
      <motion.div className="absolute inset-0 bg-[#e9e6dc] p-[6%] text-[#333] [font-family:Georgia,serif]" style={{ clipPath: clip }}>
        <div className="border-b-4 border-double border-[#7a6a4f] pb-[2%] text-center text-[clamp(0.7rem,1.4vw,1rem)] font-bold text-[#5b4a2f]" dir="auto">
          {d.oldSite}
        </div>
        <div className="mt-[3%] flex justify-center gap-[3%] text-[0.6rem] text-[#1a3fd1] underline">
          <span>Home</span>
          <span>About</span>
          <span>Products</span>
          <span>Contact</span>
        </div>
        <div className="mt-[5%] grid grid-cols-[1fr_2fr] gap-[4%]">
          <div className="space-y-[8%] border border-[#999] bg-[#f6f4ee] p-[8%] text-[0.55rem]">
            <p className="font-bold">Links</p>
            <p className="text-[#1a3fd1] underline">News</p>
            <p className="text-[#1a3fd1] underline">Guestbook</p>
          </div>
          <div className="text-[0.6rem] leading-snug">
            <div className="h-[0.4rem] w-full bg-[#bbb]" />
            <div className="mt-[4%] h-[0.4rem] w-full bg-[#bbb]" />
            <div className="mt-[4%] h-[0.4rem] w-5/6 bg-[#bbb]" />
            <div className="mt-[8%] inline-block border-2 border-[#999] bg-[#ddd] px-2 py-0.5 text-[0.55rem]">Click here</div>
          </div>
        </div>
        <span className="absolute bottom-[5%] left-[5%] rounded-md bg-[#7a6a4f] px-2 py-0.5 text-[0.6rem] font-bold text-white [font-family:var(--font-sans)]">{d.before}</span>
      </motion.div>

      <Handle left={left} live={live} />
      <Hint show={!still && !touched}>
        <svg viewBox="0 0 24 24" className="size-3 text-gold" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
          <path d="M9 7l-5 5 5 5M15 7l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {d.compareHint}
      </Hint>
    </div>
  );
}

/* --------------------------------- 3 · landing -------------------------------- */

/**
 * 3. Landing pages. On its own, the cursor (the logo's arrow) travels to the
 * real position of the call to action, clicks, and a thank-you toast appears.
 * With the pointer over the screen, the arrow follows the visitor instead and
 * the button really works.
 */
function LandingScene({ still }: { still: boolean }) {
  const { t, dir } = useLanguage();
  const d = t.services.demo;
  const box = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [live, setLive] = useState(false);
  const [toast, setToast] = useState(still);
  const [pressed, setPressed] = useState(0);

  // cursor position, in % of the screen
  const cx = useMotionValue(dir === "rtl" ? 12 : 88);
  const cy = useMotionValue(86);
  const cursorScale = useMotionValue(1);
  const left = useTransform(cx, (v) => `${v}%`);
  const top = useTransform(cy, (v) => `${v}%`);

  // where the button actually is (so the arrow lands on it, at any size and in RTL)
  const target = () => {
    const b = btn.current?.getBoundingClientRect();
    const c = box.current?.getBoundingClientRect();
    if (!b || !c) return { x: 30, y: 66 };
    return { x: ((b.left + b.width * 0.55 - c.left) / c.width) * 100, y: ((b.top + b.height * 0.6 - c.top) / c.height) * 100 };
  };

  // the self-playing loop: travel → click → toast → return
  useEffect(() => {
    if (still || live) return;
    let stopped = false;
    const ctrls: { stop: () => void }[] = [];
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const home = { x: dir === "rtl" ? 12 : 88, y: 86 };

    (async () => {
      await wait(500);
      while (!stopped) {
        const to = target();
        const a = animate(cx, to.x, { duration: 1.5, ease: [0.65, 0, 0.35, 1] });
        const b = animate(cy, to.y, { duration: 1.5, ease: [0.65, 0, 0.35, 1] });
        ctrls.push(a, b);
        await Promise.all([a, b]);
        if (stopped) return;
        const c = animate(cursorScale, [1, 0.8, 1], { duration: 0.3 });
        ctrls.push(c);
        setPressed((p) => p + 1);
        setToast(true);
        await wait(1800);
        if (stopped) return;
        setToast(false);
        const e = animate(cx, home.x, { duration: 1.2, ease: [0.65, 0, 0.35, 1] });
        const f = animate(cy, home.y, { duration: 1.2, ease: [0.65, 0, 0.35, 1] });
        ctrls.push(e, f);
        await Promise.all([e, f]);
        await wait(700);
      }
    })();

    return () => {
      stopped = true;
      ctrls.forEach((c) => c.stop());
    };
  }, [still, live, dir, cx, cy, cursorScale]);

  const follow = (e: React.PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    cx.set(((e.clientX - r.left) / r.width) * 100);
    cy.set(((e.clientY - r.top) / r.height) * 100);
  };

  const click = () => {
    setPressed((p) => p + 1);
    setToast(true);
    animate(cursorScale, [1, 0.8, 1], { duration: 0.3 });
  };
  useEffect(() => {
    if (!live || !toast) return;
    const id = window.setTimeout(() => setToast(false), 2200);
    return () => clearTimeout(id);
  }, [live, toast, pressed]);

  return (
    <div
      ref={box}
      className={`relative h-full overflow-hidden bg-midnight p-[6%] text-vanilla ${live ? "cursor-none" : ""}`}
      dir={dir}
      {...(still
        ? {}
        : {
            onPointerEnter: (e: React.PointerEvent<HTMLElement>) => {
              setLive(true);
              setToast(false);
              follow(e);
            },
            onPointerMove: follow,
            onPointerLeave: () => setLive(false),
          })}
    >
      <div aria-hidden="true" className="absolute -right-[10%] -top-[30%] size-[70%] rounded-full bg-[radial-gradient(circle,rgb(245_197_66/0.35),transparent_65%)]" />
      <div className="relative flex items-center justify-between">
        <div className="h-[0.55rem] w-[16%] rounded bg-gold" />
        <div className="flex w-[34%] justify-end gap-[8%]">
          {[0, 1, 2].map((k) => (
            <div key={k} className="h-[0.4rem] flex-1 rounded bg-vanilla/25" />
          ))}
        </div>
      </div>
      <div className="relative mt-[10%] max-w-[70%]">
        <p className="text-[clamp(0.95rem,2.1vw,1.6rem)] font-extrabold leading-tight tracking-tight">{d.landingTitle}</p>
        <div className="mt-[5%] h-[0.45rem] w-full rounded bg-vanilla/20" />
        <div className="mt-[3%] h-[0.45rem] w-3/4 rounded bg-vanilla/20" />
        <button
          ref={btn}
          type="button"
          tabIndex={-1}
          aria-hidden="true"
          onClick={click}
          className={`relative mt-[8%] inline-block rounded-xl bg-gold px-[7%] py-[3%] text-[clamp(0.6rem,1.2vw,0.9rem)] font-bold text-midnight transition-transform hover:scale-105 ${live ? "cursor-none" : ""}`}
        >
          {d.landingCta}
          {/* click ripple */}
          <motion.span
            key={pressed}
            className="pointer-events-none absolute inset-0 rounded-xl"
            initial={{ boxShadow: "0 0 0 0 rgb(245 197 66 / 0.7)" }}
            animate={{ boxShadow: pressed ? "0 0 0 16px rgb(245 197 66 / 0)" : "0 0 0 0 rgb(245 197 66 / 0)" }}
            transition={{ duration: 0.7 }}
          />
        </button>
      </div>

      {/* the arrow */}
      {!still && (
        <motion.svg
          aria-hidden="true"
          viewBox="-6 -6 110 162"
          className="pointer-events-none absolute z-10 w-[4%] min-w-3.5 drop-shadow"
          style={{ left, top, scale: cursorScale, originX: 0, originY: 0 }}
        >
          <path d={MARK.cursor} fill="var(--vanilla)" stroke="var(--midnight)" strokeWidth="9" strokeLinejoin="round" />
        </motion.svg>
      )}

      <Hint show={!still && !live && !toast}>{d.tryHint}</Hint>

      {/* toast */}
      <motion.div
        className="pointer-events-none absolute bottom-[7%] left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full bg-vanilla px-4 py-2 text-[clamp(0.55rem,1vw,0.78rem)] font-semibold text-navy shadow-xl"
        initial={false}
        animate={{ opacity: toast ? 1 : 0, y: toast ? 0 : 16 }}
        transition={{ duration: 0.35, ease }}
      >
        <span className="grid size-4 place-items-center rounded-full bg-mint text-white">
          <svg viewBox="0 0 24 24" className="size-3" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
            <path d="M5 12l5 5L20 7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        {d.landingToast}
      </motion.div>
    </div>
  );
}
