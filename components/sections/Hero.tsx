"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useIntro } from "@/components/providers/IntroProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import Magnetic from "@/components/ui/Magnetic";
import RollText from "@/components/ui/RollText";
import SplitReveal from "@/components/ui/SplitReveal";
import ToolIcon, { toolTitle } from "@/components/ui/ToolIcon";
import { useFinePointer } from "@/lib/hooks";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Hero, laid out like the client's reference: text and actions on one side;
 * on the other, the cut-out portrait standing over a large glowing circle,
 * a live code card beside it, and the technologies as real logos below the
 * buttons.
 */
export default function Hero() {
  const { t } = useLanguage();
  const { ready } = useIntro();
  const { scrollTo } = useSmoothScroll();
  const h = t.hero;
  const ref = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const stageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "6%"]);

  const fade = (delay: number) => ({
    initial: { opacity: 0, y: 18 },
    animate: ready ? { opacity: 1, y: 0 } : undefined,
    transition: { duration: 0.9, ease, delay },
  });

  return (
    <section
      id="top"
      ref={ref}
      aria-labelledby="hero-title"
      className="relative overflow-hidden bg-midnight pt-[calc(var(--nav-h)+2.5rem)] text-vanilla lg:flex lg:min-h-[100svh] lg:items-center lg:pt-[var(--nav-h)]"
    >
      <div className="container-x relative grid items-center gap-10 pb-20 lg:grid-cols-12 lg:gap-6 lg:pb-0">
        {/* ---------------- text ---------------- */}
        <motion.div style={{ y: textY }} className="pb-4 lg:col-span-6 lg:pb-16">
          <motion.p {...fade(0)} className="eyebrow inline-flex items-center gap-2.5 rounded-lg border border-vanilla/10 bg-navy-soft/60 px-3.5 py-2 text-gold">
            <span className="size-1.5 rounded-full bg-gold" />
            {h.eyebrow}
          </motion.p>

          <h1 id="hero-title" className="mt-6">
            <span className="block text-[clamp(2.2rem,3.7vw,3rem)] leading-[1.05]">
              <SplitReveal text={h.hi} play={ready} delay={0.1} />{" "}
              <SplitReveal text={h.name} play={ready} delay={0.25} className="text-gold" />
            </span>
            <span className="mt-2 block text-[clamp(1.3rem,2.2vw,1.8rem)] leading-[1.2] tracking-[-0.04em]">
              <SplitReveal text={`${h.line1} ${h.line2}`} play={ready} delay={0.4} stagger={0.05} />
            </span>
          </h1>

          <motion.p {...fade(0.7)} className="mt-5 max-w-[46ch] text-base leading-relaxed text-vanilla/70">
            {h.intro}
          </motion.p>

          <motion.div {...fade(0.85)} className="mt-8 flex flex-wrap gap-3">
            <Magnetic>
              <a
                href="#projects"
                onClick={(e) => {
                  e.preventDefault();
                  scrollTo("projects");
                }}
                className="group inline-flex h-12 items-center gap-2.5 rounded-xl bg-gold px-6 text-[0.95rem] font-bold text-midnight shadow-[0_14px_30px_-14px_rgb(245_197_66/0.7)]"
              >
                <RollText>{h.primaryCta}</RollText>
                <svg viewBox="0 0 24 24" className="size-4 transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="M7 17L17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </Magnetic>
            <Magnetic>
              {h.cvHref ? (
                <a href={h.cvHref} download className="group inline-flex h-12 items-center gap-2.5 rounded-xl border border-vanilla/35 px-6 text-[0.95rem] font-bold transition-colors hover:border-vanilla hover:bg-vanilla hover:text-midnight">
                  <RollText>{h.cvCta}</RollText>
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
                    <path d="M12 4v12m0 0l-5-5m5 5l5-5M5 20h14" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </a>
              ) : (
                <a
                  href="#contact"
                  onClick={(e) => {
                    e.preventDefault();
                    scrollTo("contact");
                  }}
                  className="group inline-flex h-12 items-center gap-2.5 rounded-xl border border-vanilla/35 px-6 text-[0.95rem] font-bold transition-colors hover:border-vanilla hover:bg-vanilla hover:text-midnight"
                >
                  <RollText>{t.contact.cta}</RollText>
                </a>
              )}
            </Magnetic>
          </motion.div>

          {/* technologies: the real logos, in their own colours */}
          <motion.div {...fade(1)} className="mt-10">
            <p className="eyebrow text-vanilla/60">{h.toolsLabel}</p>
            <ul className="mt-4 flex flex-wrap items-center gap-x-[clamp(0.85rem,3.2vw,1.25rem)] gap-y-3">
              {h.tools.map((tool, i) => (
                <motion.li
                  key={tool}
                  className="group relative"
                  initial={{ opacity: 0, y: 12, scale: 0.7 }}
                  animate={ready ? { opacity: 1, y: 0, scale: 1 } : undefined}
                  transition={{ type: "spring", stiffness: 300, damping: 18, delay: 1.1 + i * 0.07 }}
                >
                  <ToolIcon name={tool} className="size-7 transition-transform sm:size-8 duration-300 group-hover:-translate-y-1 group-hover:scale-110" />
                  <span className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-vanilla px-2 py-0.5 text-[0.7rem] font-semibold text-midnight opacity-0 transition-opacity group-hover:opacity-100">
                    {toolTitle(tool)}
                  </span>
                  <span className="sr-only">{toolTitle(tool)}</span>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </motion.div>

        {/* ---------------- portrait stage ---------------- */}
        <motion.div style={{ y: stageY }} className="relative mx-auto h-[400px] w-full max-w-[520px] sm:h-[460px] lg:col-span-6 lg:h-[520px]">
          <Stage ready={ready} />
        </motion.div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
function Stage({ ready }: { ready: boolean }) {
  const { t } = useLanguage();
  const h = t.hero;
  const fine = useFinePointer();

  // the floating cards drift with the pointer, the circle drifts the other way
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18 });
  const sy = useSpring(my, { stiffness: 80, damping: 18 });
  const nearX = useTransform(sx, (v) => v * 16);
  const nearY = useTransform(sy, (v) => v * 16);
  const farX = useTransform(sx, (v) => v * -10);
  const farY = useTransform(sy, (v) => v * -10);

  useEffect(() => {
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, mx, my]);

  return (
    <div className="absolute inset-0" dir="ltr">
      <DotGrid className="absolute right-[2%] top-[4%]" ready={ready} />

      {/* the portrait, clipped to its circle */}
      <motion.div style={{ x: farX, y: farY }} className="absolute left-1/2 top-1/2 aspect-square w-[min(76%,400px)] -translate-x-1/2 -translate-y-1/2">
        {/* orbit: a dotted ring draws itself around the circle, a small light travels on it */}
        <svg viewBox="0 0 100 100" className="absolute -inset-[10%] size-[120%] overflow-visible" aria-hidden="true">
          <motion.circle
            cx="50"
            cy="50"
            r="49.5"
            fill="none"
            stroke="rgb(246 239 223 / 0.22)"
            strokeWidth="0.35"
            strokeLinecap="round"
            strokeDasharray="0.6 1.8"
            initial={{ pathLength: 0, opacity: 0 }}
            animate={ready ? { pathLength: 1, opacity: 1 } : undefined}
            transition={{ duration: 2.2, ease: [0.65, 0, 0.35, 1], delay: 0.6 }}
          />
        </svg>
        <motion.div
          aria-hidden="true"
          className="absolute -inset-[10%]"
          initial={{ opacity: 0, rotate: -40 }}
          animate={ready ? { opacity: 1, rotate: 320 } : undefined}
          transition={{ opacity: { delay: 2.4, duration: 0.6 }, rotate: { duration: 26, repeat: Infinity, ease: "linear", delay: 2.4 } }}
        >
          <span className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold shadow-[0_0_14px_3px_rgb(245_197_66/0.8)]" />
        </motion.div>

        {/* the circle floats gently once it has arrived */}
        <motion.div
          className="size-full"
          animate={ready ? { y: [0, -8, 0] } : undefined}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 2.6 }}
        >
          {/* opens from its centre like an iris */}
          <motion.div
            className="relative size-full overflow-hidden rounded-full bg-[radial-gradient(circle_at_32%_26%,#ffe39a_0%,#f5c542_46%,#c99a1e_100%)] shadow-[0_0_90px_6px_rgb(245_197_66/0.22)]"
            initial={{ clipPath: "circle(0% at 50% 55%)" }}
            animate={ready ? { clipPath: "circle(71% at 50% 55%)" } : undefined}
            transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1], delay: 0.3 }}
          >
            {/* the cut-out rises up inside the circle */}
            {/* the photo fills the whole circle */}
<motion.div
  className="absolute inset-0"
  initial={{ y: "28%", scale: 1.1 }}
  animate={ready ? { y: "0%", scale: 1 } : undefined}
  transition={{ duration: 1.6, ease, delay: 0.75 }}
>
  <Image
    src={h.cutout}
    alt={h.portraitAlt}
    fill
    priority
    sizes="(min-width: 1024px) 400px, 76vw"
    className="object-cover object-[50%_20%]"
  />
</motion.div>
            {/* depth: a soft shade along the bottom rim */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_-34px_44px_-24px_rgb(10_26_49/0.45)]" />
          </motion.div>
        </motion.div>
      </motion.div>

      {/* badge */}
      <motion.div style={{ x: nearX, y: nearY }} className="absolute left-[0%] top-[8%] z-10">
        <motion.div
          className="flex items-center gap-3 rounded-2xl bg-vanilla px-3.5 py-3 text-midnight shadow-xl"
          initial={{ opacity: 0, scale: 0.5, rotate: -8 }}
          animate={ready ? { opacity: 1, scale: 1, rotate: 0, y: [0, -8, 0] } : undefined}
          transition={{ opacity: { delay: 1.2 }, scale: { type: "spring", stiffness: 300, damping: 16, delay: 1.2 }, rotate: { delay: 1.2 }, y: { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 } }}
        >
          <span className="grid h-10 min-w-10 place-items-center rounded-lg bg-gold px-1.5 font-mono text-sm font-bold">[{h.badgeValue}]</span>
          <span className="max-w-[6.5rem] text-xs font-semibold leading-tight" dir="auto">
            {h.badgeLabel}
          </span>
        </motion.div>
      </motion.div>

      {/* live code card */}
<motion.div style={{ x: nearX, y: nearY }} className="absolute bottom-[2%] right-[-2%] z-10 w-[min(54%,232px)] sm:right-[-6%]">
  <div className="origin-bottom-right scale-75 lg:scale-100">
    <CodeCard ready={ready} />
  </div>
</motion.div>

      {/* handwritten note + arrow pointing at the portrait */}
      <motion.div aria-hidden="true" className="absolute bottom-[8%] left-[-2%] z-20 text-vanilla sm:left-[-6%]" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : undefined} transition={{ delay: 2.2 }}>
        <motion.p
          className="-rotate-12 font-[family-name:var(--font-caveat)] text-[1.6rem] leading-none"
          initial={{ clipPath: "inset(0 100% 0 0)" }}
          animate={ready ? { clipPath: "inset(0 0% 0 0)" } : undefined}
          transition={{ duration: 0.9, ease: "easeInOut", delay: 2.2 }}
          dir="auto"
        >
          {h.thatsMe}
        </motion.p>
        <svg viewBox="0 0 90 70" className="ms-3 mt-1 w-20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <motion.path d="M6 4 C 2 30, 14 52, 34 48 C 52 44, 46 26, 34 32 C 22 40, 40 62, 82 56" initial={{ pathLength: 0 }} animate={ready ? { pathLength: 1 } : undefined} transition={{ duration: 1, ease: "easeInOut", delay: 2.9 }} />
          <motion.path d="M72 48 L83 56 L71 63" initial={{ pathLength: 0 }} animate={ready ? { pathLength: 1 } : undefined} transition={{ duration: 0.3, delay: 3.8 }} />
        </svg>
      </motion.div>
    </div>
  );
}

/** "</> Code" card: its code types itself with syntax colours, then the caret blinks. */
function CodeCard({ ready }: { ready: boolean }) {
  const { t } = useLanguage();
  const h = t.hero;
  const tokens: { c: string; v: string }[][] = [
    [{ c: "text-gold-soft", v: "const " }, { c: "text-vanilla", v: "developer = {" }],
    [{ c: "text-vanilla/80", v: "  name: " }, { c: "text-[#fde7a8]", v: `"${h.codeName}"` }, { c: "text-vanilla/80", v: "," }],
    [{ c: "text-vanilla/80", v: "  skills: [" }],
    ...h.codeSkills.map((s, i) => [{ c: "text-[#fde7a8]", v: `    "${s}"` }, { c: "text-vanilla/80", v: i < h.codeSkills.length - 1 ? "," : "" }]),
    [{ c: "text-vanilla/80", v: "  ]," }],
    [{ c: "text-vanilla/80", v: "  mission:" }],
    [{ c: "text-[#fde7a8]", v: `    "${h.codeMission}"` }],
    [{ c: "text-vanilla", v: "};" }],
  ];
  const total = tokens.reduce((n, line) => n + line.reduce((m, tk) => m + tk.v.length, 0) + 1, 0);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let n = 0;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        n += 2;
        setCount(Math.min(n, total));
        if (n >= total) clearInterval(id);
      }, 24);
    }, 1700);
    return () => {
      clearTimeout(start);
      clearInterval(id);
    };
  }, [ready, total]);

  let left = count;
  const lines = tokens.map((line) => {
    const out = line.map((tk) => {
      const take = Math.max(0, Math.min(tk.v.length, left));
      left -= take;
      return { c: tk.c, v: tk.v.slice(0, take) };
    });
    left -= 1;
    return out;
  });
  const done = count >= total;

  return (
    <motion.div
      className="overflow-hidden rounded-2xl border border-vanilla/10 bg-codebg/95 shadow-2xl backdrop-blur"
      initial={{ opacity: 0, x: 40 }}
      animate={ready ? { opacity: 1, x: 0 } : undefined}
      transition={{ duration: 0.9, ease, delay: 1.45 }}
    >
      <div className="flex items-center justify-between border-b border-vanilla/10 px-4 py-2.5 font-mono text-xs">
        <span className="text-gold">&lt;/&gt; <span className="text-vanilla/80">Code</span></span>
        <span className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-mint opacity-60" />
          <span className="relative size-2 rounded-full bg-mint" />
        </span>
      </div>
      <span className="sr-only">{`const developer = { name: "${h.codeName}", skills: [${h.codeSkills.join(", ")}], mission: "${h.codeMission}" }`}</span>
      <pre aria-hidden="true" className="min-h-[11.4rem] overflow-hidden px-4 py-3 font-mono text-[0.68rem] leading-[1.65]">
        {lines.map((line, i) => (
          <div key={i} className="whitespace-pre">
            {line.map((tk, j) => (
              <span key={j} className={tk.c}>
                {tk.v}
              </span>
            ))}
            {!done && line.some((tk) => tk.v.length) && lines[i + 1]?.every((tk) => !tk.v.length) && <Caret />}
            {done && i === lines.length - 1 && <Caret />}
          </div>
        ))}
      </pre>
    </motion.div>
  );
}

function Caret() {
  return <span aria-hidden="true" className="caret ms-px inline-block h-[1em] w-[0.5em] translate-y-[0.15em] bg-gold" />;
}

/** A small grid of dots; the ones near the pointer grow and turn yellow. */
function DotGrid({ className = "", ready }: { className?: string; ready: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const [p, setP] = useState<{ x: number; y: number } | null>(null);
  const cols = 8;
  const rows = 6;
  const gap = 18;

  useEffect(() => {
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const r = ref.current?.getBoundingClientRect();
        if (r) setP({ x: e.clientX - r.left, y: e.clientY - r.top });
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      className={`grid ${className}`}
      style={{ gridTemplateColumns: `repeat(${cols}, ${gap}px)`, gridAutoRows: `${gap}px` }}
      initial={{ opacity: 0 }}
      animate={ready ? { opacity: 1 } : undefined}
      transition={{ delay: 1, duration: 1 }}
    >
      {Array.from({ length: cols * rows }, (_, i) => {
        const cx = (i % cols) * gap + gap / 2;
        const cy = Math.floor(i / cols) * gap + gap / 2;
        const d = p ? Math.hypot(p.x - cx, p.y - cy) : 999;
        const k = Math.max(0, 1 - d / 120);
        return (
          <span key={i} className="grid place-items-center">
            <span
              className="block size-[3px] rounded-full transition-[transform,background-color] duration-300"
              style={{ transform: `scale(${1 + k * 1.8})`, backgroundColor: k > 0.05 ? "var(--gold)" : "rgb(246 239 223 / 0.22)" }}
            />
          </span>
        );
      })}
    </motion.div>
  );
}
