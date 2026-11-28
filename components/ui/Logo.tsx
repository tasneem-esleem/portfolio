"use client";

import { motion, type Transition } from "framer-motion";

/**
 * Tasneem Esleem's logo, rebuilt as a vector from the supplied artwork:
 * a "T" whose bar runs into an "E", the E's middle stroke replaced by a
 * mouse cursor, and a square full stop. Letters use currentColor; the
 * squares use the site's accent.
 *
 * `animated` plays the intro: the bar sweeps in, the stem drops, the E's
 * strokes slide in, then the cursor flies in and "clicks" the logo alive —
 * a ripple, and the square pops.
 */

const ease = [0.76, 0, 0.24, 1] as const;

export const MARK = {
  bar: "M10 55 C10 26 32 5 64 5 H425 V55 Z",
  stem: "M155 55 H205 V255 H186 C168 255 155 242 155 224 Z",
  mid: "M352 100 H497 C497 124 480 142 456 142 H374 Z",
  low: "M392 190 H497 C497 226 474 255 438 255 H420 Z",
  cursor: "M0 0 L0 128 L31 98 L55 148 L77 138 L54 90 L96 90 Z",
};

export function LogoMark({
  className = "h-9 w-auto",
  animated = false,
  delay = 0,
  pace = 1,
}: {
  className?: string;
  animated?: boolean;
  delay?: number;
  /** >1 plays the assembly slower. */
  pace?: number;
}) {
  const at = (d: number) => delay + d * pace;
  const t = (d: number, extra: Transition = {}): Transition => ({
    ease,
    ...extra,
    duration: (extra.duration ?? 0.7) * pace,
    delay: at(d),
  });

  if (!animated) {
    return (
      <svg viewBox="0 0 507 262" className={className} aria-hidden="true">
        <path d={MARK.bar} fill="currentColor" />
        <path d={MARK.stem} fill="currentColor" />
        <path d={MARK.mid} fill="currentColor" />
        <path d={MARK.low} fill="currentColor" />
        <path d={MARK.cursor} fill="currentColor" transform="translate(262 88) rotate(-14) scale(1.08)" />
        <rect x="447" y="5" width="50" height="50" fill="var(--gold)" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 507 262" className={className} aria-hidden="true" overflow="visible">
      {/* T bar sweeps in from the start edge */}
      <motion.path
        d={MARK.bar}
        fill="currentColor"
        initial={{ clipPath: "inset(0 100% 0 0)" }}
        animate={{ clipPath: "inset(0 0% 0 0)" }}
        transition={t(0, { duration: 0.8 })}
      />
      {/* stem drops from the bar */}
      <motion.path
        d={MARK.stem}
        fill="currentColor"
        initial={{ clipPath: "inset(0 0 100% 0)" }}
        animate={{ clipPath: "inset(0 0 0% 0)" }}
        transition={t(0.35)}
      />
      {/* E strokes slide in */}
      <motion.path d={MARK.mid} fill="currentColor" initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={t(0.55)} />
      <motion.path d={MARK.low} fill="currentColor" initial={{ x: 60, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={t(0.65)} />
      {/* the cursor flies in along a curve, then clicks */}
      <motion.g
        initial={{ x: 220, y: 190, rotate: 18, opacity: 0 }}
        animate={{ x: [220, 120, 0], y: [190, 30, 0], rotate: [18, 4, 0], opacity: [0, 1, 1] }}
        transition={{ duration: 0.9 * pace, delay: at(0.85), ease: [0.22, 1, 0.36, 1], times: [0, 0.6, 1] }}
      >
        <g transform="translate(262 88) rotate(-14) scale(1.08)">
          <motion.path
            d={MARK.cursor}
            fill="currentColor"
            initial={{ scale: 1 }}
            animate={{ scale: [1, 0.82, 1] }}
            transition={{ duration: 0.28, delay: at(1.78) }}
            style={{ transformBox: "fill-box", transformOrigin: "0 0" }}
          />
        </g>
      </motion.g>
      {/* click ripple at the cursor tip */}
      <motion.circle
        cx="262"
        cy="88"
        r="46"
        fill="none"
        stroke="var(--gold)"
        strokeWidth="5"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1.4], opacity: [0.9, 0] }}
        transition={{ duration: 0.8, delay: at(1.8), ease: "easeOut" }}
        style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
      />
      {/* the square pops */}
      <motion.rect
        x="447"
        y="5"
        width="50"
        height="50"
        fill="var(--gold)"
        initial={{ scale: 0, rotate: -90 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 420, damping: 13, delay: at(1.95) }}
        style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}
      />
    </svg>
  );
}

/** Mark + divider + wordmark, as in the supplied logo. */
export default function Logo({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center ${compact ? "gap-2.5" : "gap-4"} ${className}`} dir="ltr">
      <LogoMark className={compact ? "h-7 w-auto" : "h-10 w-auto"} />
      {!compact && <span aria-hidden="true" className="h-8 w-px bg-current opacity-60" />}
      <span className={`font-[family-name:var(--font-jakarta)] text-[1.05rem] font-extrabold tracking-[-0.02em] ${compact ? "hidden sm:inline" : ""}`}>
        Tasneem Esleem
        <span className="ms-0.5 inline-block size-[0.32em] bg-gold align-baseline" />
      </span>
    </span>
  );
}
