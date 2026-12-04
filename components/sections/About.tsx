"use client";

import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import LocalTime from "@/components/ui/LocalTime";
import { LogoMark } from "@/components/ui/Logo";
import SplitReveal from "@/components/ui/SplitReveal";
import { useFinePointer } from "@/lib/hooks";

const ease = [0.16, 1, 0.3, 1] as const;

const VALUE_ICONS = {
  pixel: <path d="M4 4h16v16H4zM4 9h16M9 9v11" />,
  user: <path d="M12 12a4 4 0 100-8 4 4 0 000 8zM5 20a7 7 0 0114 0" />,
  clock: <path d="M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2" />,
  chat: <path d="M5 5h14v10H9l-4 4z" />,
};

/**
 * About, told as: who I am (a statement that lights up as you read it),
 * proof (numbers that count up), how I work (values), and where I'm coming
 * from (a journey line that draws itself).
 * The one memorable object: a "developer pass" hanging from a lanyard. It
 * swings like a pendulum with the scroll, can be grabbed and swung, and tilts
 * toward the pointer with a moving shine.
 */
export default function About() {
  const { t } = useLanguage();
  const a = t.about;

  return (
    <section id="about" aria-labelledby="about-title" className="cv-auto surface-light section-y overflow-hidden bg-vanilla text-navy">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          {/* ---------- story ---------- */}
          <div className="lg:col-span-7">
            <motion.p initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="eyebrow text-ochre">
              {a.eyebrow}
            </motion.p>
            <h2 id="about-title" className="title mt-4">
              <SplitReveal text={a.titleA} />
              <br />
              <SplitReveal text={a.titleAccent} className="text-ochre" delay={0.15} /> <SplitReveal text={a.titleB} delay={0.25} />
            </h2>

            <LitStatement text={a.body} className="mt-5 max-w-[40ch] text-[clamp(1.05rem,1.4vw,1.25rem)] font-medium leading-[1.55] tracking-[-0.01em]" />

            <Stats />

            <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {a.values.map((v, i) => (
                <motion.li
                  key={v.title}
                  className="flex gap-4"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                  transition={{ duration: 0.8, ease, delay: i * 0.08 }}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-navy text-vanilla">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      {VALUE_ICONS[v.icon]}
                    </svg>
                  </span>
                  <div>
                    <h3 className="text-[0.95rem] tracking-tight">{v.title}</h3>
                    <p className="mt-0.5 text-sm text-sage">{v.body}</p>
                  </div>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* ---------- the pass ---------- */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+1rem)]">
              <DevPass />
            </div>
          </div>
        </div>

        <Journey />
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* The statement: each word goes from faint to full as it scrolls through.     */
/* -------------------------------------------------------------------------- */
function LitStatement({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
  const words = text.split(" ");
  if (reduce) return <p className={className}>{text}</p>;
  return (
    <p ref={ref} className={className}>
      {/* screen readers (and contrast checks) get the plain sentence; the fading words are decoration */}
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <LitWord key={`${w}-${i}`} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {w}
          </LitWord>
        ))}
      </span>
    </p>
  );
}

function LitWord({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <>
      <motion.span style={{ opacity }} data-w={children} className="before:content-[attr(data-w)]" />{" "}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Proof: three true numbers that count up once.                               */
/* -------------------------------------------------------------------------- */
function Stats() {
  const { t } = useLanguage();
  const ref = useRef<HTMLDListElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  return (
    <dl ref={ref} className="mt-7 grid grid-cols-3 divide-x divide-navy/10 border-y border-navy/10 py-4">
      {t.about.stats.map((s, i) => (
        <div key={s.label} className="px-4 first:ps-0 last:pe-0 sm:px-6">
          <dt className="sr-only">{s.label}</dt>
          <dd className="font-[family-name:var(--font-jakarta)] text-[clamp(1.6rem,2.4vw,2.1rem)] font-extrabold leading-none tracking-[-0.04em]" dir="ltr">
            <CountUp to={s.value} run={inView} delay={i * 0.15} />
            <span className="text-gold">{s.suffix}</span>
          </dd>
          <dd aria-hidden="true" className="mt-1.5 text-xs text-sage">
            {s.label}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function CountUp({ to, run, delay = 0 }: { to: number; run: boolean; delay?: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    if (reduce) {
      const id = requestAnimationFrame(() => setN(to));
      return () => cancelAnimationFrame(id);
    }
    const c = animate(0, to, { duration: 1.6, delay, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [run, to, delay, reduce]);
  return <>{String(n).padStart(2, "0")}</>;
}

/* -------------------------------------------------------------------------- */
/* The developer pass on its lanyard.                                          */
/* -------------------------------------------------------------------------- */
function DevPass() {
  const { t } = useLanguage();
  const a = t.about;
  const p = a.pass;
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  // pendulum: an underdamped spring, nudged by scroll speed and by dragging
  const swing = useMotionValue(0);
  const rotate = useSpring(swing, { stiffness: 55, damping: 5, mass: 1 });
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const release = useRef(0);
  useMotionValueEvent(velocity, "change", (v) => {
    if (reduce) return;
    swing.set(Math.max(-7, Math.min(7, -v / 260)));
    clearTimeout(release.current);
    release.current = window.setTimeout(() => swing.set(0), 90);
  });
  useEffect(() => () => clearTimeout(release.current), []);

  // 3D tilt + moving shine on the card
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const tiltY = useSpring(useTransform(px, [0, 1], [-10, 10]), { stiffness: 160, damping: 18 });
  const tiltX = useSpring(useTransform(py, [0, 1], [8, -8]), { stiffness: 160, damping: 18 });
  const shineX = useTransform(px, (v) => `${v * 100}%`);
  const shineY = useTransform(py, (v) => `${v * 100}%`);
  const shine = useMotionTemplate`radial-gradient(420px circle at ${shineX} ${shineY}, rgb(255 255 255 / 0.14), transparent 55%)`;
  const sheenPos = useTransform(px, (v) => `${v * 100}% 50%`);

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!fine || reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <div ref={ref} className="relative mx-auto w-full max-w-[300px] [perspective:1200px]">
      {/* the pass drops in from above and settles like a pendulum */}
      <motion.div
        initial={reduce ? false : { y: -160, rotate: -14, opacity: 0 }}
        animate={inView ? { y: 0, rotate: 0, opacity: 1 } : undefined}
        transition={{ y: { type: "spring", stiffness: 70, damping: 11 }, rotate: { type: "spring", stiffness: 60, damping: 5 }, opacity: { duration: 0.4 } }}
        style={{ transformOrigin: "50% 0%" }}
      >
        <motion.div style={{ rotate: reduce ? 0 : rotate, transformOrigin: "50% 0%" }}>
          {/* lanyard */}
          <div aria-hidden="true" className="relative mx-auto h-16 w-7 overflow-hidden rounded-b-sm bg-gold">
            <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 whitespace-nowrap py-2 text-[0.5rem] font-extrabold tracking-[0.3em] text-midnight/70 [writing-mode:vertical-rl]">
              TASNEEM ESLEEM
            </span>
            <span className="absolute inset-y-0 left-[3px] w-px bg-midnight/15" />
            <span className="absolute inset-y-0 right-[3px] w-px bg-midnight/15" />
          </div>
          {/* clip */}
          <div aria-hidden="true" className="relative z-10 mx-auto -mt-1 h-5 w-12 rounded-md border-[3px] border-[#c9cfd9] bg-gradient-to-b from-[#eef1f6] to-[#aab2c0] shadow-sm" />

          {/* the card: drag it to swing, tilts toward the pointer */}
          <motion.div
            drag={reduce ? false : "x"}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.25}
            dragSnapToOrigin
            onDrag={(_, info) => swing.set(Math.max(-22, Math.min(22, info.offset.x * 0.12)))}
            onDragEnd={() => swing.set(0)}
            onPointerMove={onMove}
            onPointerLeave={onLeave}
            style={{ rotateX: tiltX, rotateY: tiltY, transformStyle: "preserve-3d" }}
            className="relative -mt-2.5 cursor-grab touch-pan-y overflow-hidden rounded-[1.5rem] bg-navy p-5 text-vanilla shadow-[0_40px_70px_-30px_rgb(10_26_49/0.7)] active:cursor-grabbing"
          >
            {/* holder slot */}
            <div aria-hidden="true" className="mx-auto -mt-1 mb-4 h-2 w-16 rounded-full bg-midnight" />

            <div className="flex items-center justify-between">
              <LogoMark className="h-6 w-auto text-vanilla" />
              <span className="eyebrow text-[0.65rem] text-gold">{p.title}</span>
            </div>

            {/* photo */}
            <div className="mt-5 flex items-center gap-4">
              <div className="relative size-20 shrink-0 overflow-hidden rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffe39a_0%,#f5c542_46%,#c99a1e_100%)] ring-4 ring-midnight">
                <Image src={t.hero.cutout} alt="" fill sizes="80px" className="object-cover object-[50%_8%] [transform:scale(1.15)_translateY(8%)]" />
              </div>
              <div className="min-w-0">
                <p className="text-lg font-extrabold leading-tight tracking-tight">{a.portraitName}</p>
                <p className="mt-1 text-sm font-semibold text-gold">{a.portraitRole}</p>
              </div>
            </div>

            <dl className="mt-5 space-y-2.5 border-t border-vanilla/10 pt-4 text-[0.82rem]">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-vanilla/55">{p.basedLabel}</dt>
                <dd className="text-end">
                  {p.basedPlace} · <LocalTime />
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-vanilla/55">{p.stackLabel}</dt>
                <dd className="text-end" dir="ltr">
                  {p.stack}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-vanilla/55">{p.statusLabel}</dt>
                <dd className="flex items-center gap-2 font-semibold">
                  <span className="relative flex size-2">
                    <span className="absolute inset-0 animate-ping rounded-full bg-mint opacity-60" />
                    <span className="relative size-2 rounded-full bg-mint" />
                  </span>
                  {p.status}
                </dd>
              </div>
            </dl>

            {/* barcode + id + signature */}
            <div className="mt-5 flex items-end justify-between gap-4 border-t border-vanilla/10 pt-4">
              <div>
                <div
                  aria-hidden="true"
                  className="h-8 w-28 opacity-80"
                  style={{
                    background:
                      "repeating-linear-gradient(90deg, var(--vanilla) 0 2px, transparent 2px 4px, var(--vanilla) 4px 5px, transparent 5px 8px, var(--vanilla) 8px 11px, transparent 11px 13px)",
                  }}
                />
                <p className="mt-1.5 font-mono text-[0.65rem] tracking-[0.3em] text-vanilla/60" dir="ltr">
                  {p.id}
                </p>
              </div>
              <p className="-rotate-6 font-[family-name:var(--font-caveat)] text-2xl text-gold" dir="ltr">
                {a.signature}
              </p>
            </div>

            {/* light: a soft spot that follows the pointer + a gold sheen band */}
            <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: shine }} />
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-60 mix-blend-soft-light"
              style={{
                backgroundImage: "linear-gradient(115deg, transparent 35%, rgb(245 197 66 / 0.35) 48%, rgb(255 255 255 / 0.25) 52%, transparent 65%)",
                backgroundSize: "250% 100%",
                backgroundPosition: sheenPos,
              }}
            />
          </motion.div>
        </motion.div>
      </motion.div>

      {fine && !reduce && (
        <p className="mt-3 flex items-center justify-center gap-2 text-xs text-sage">
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M8 12h8m-8 0l3-3m-3 3l3 3m5-3l-3-3m3 3l-3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {p.hint}
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Journey: a real sequence, so the steps are numbered; the line draws itself. */
/* -------------------------------------------------------------------------- */
function Journey() {
  const { t } = useLanguage();
  const { scrollTo } = useSmoothScroll();
  const a = t.about;
  const ref = useRef<HTMLOListElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });

  return (
    <div className="mt-14 border-t border-navy/10 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h3 className="text-[clamp(1.25rem,1.8vw,1.5rem)] tracking-[-0.03em]">{a.journeyTitle}</h3>
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            scrollTo("contact");
          }}
          className="group inline-flex h-11 items-center gap-2 rounded-full bg-navy px-5 text-sm font-bold text-vanilla transition-colors hover:bg-gold hover:text-midnight"
        >
          {a.cta}
          <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:translate-x-0.5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </a>
      </div>

      <ol ref={ref} className="relative mt-8 grid gap-8 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {/* the line behind the dots (large screens) */}
        <span aria-hidden="true" className="absolute inset-x-0 top-5 hidden h-px bg-navy/10 lg:block" />
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 top-5 hidden h-px origin-left bg-gold lg:block rtl:origin-right"
          initial={{ scaleX: 0 }}
          animate={inView ? { scaleX: 1 } : undefined}
          transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1], delay: 0.2 }}
        />
        {a.journey.map((step, i) => (
          <motion.li
            key={step.title}
            className="relative"
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 0.9, ease, delay: 0.3 + i * 0.45 }}
          >
            <span
              className={`relative grid size-10 place-items-center rounded-full font-mono text-sm font-bold ${
                i === a.journey.length - 1 ? "bg-gold text-midnight shadow-[0_0_0_6px_rgb(245_197_66/0.25)]" : "bg-navy text-vanilla"
              }`}
              dir="ltr"
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <h4 className="mt-4 text-base font-bold tracking-tight">{step.title}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-sage">{step.body}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  );
}
