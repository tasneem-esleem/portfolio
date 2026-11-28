"use client";

import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import { useRef } from "react";

const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

/**
 * "Let's work together" band from the mockup: the phrase alternates solid
 * and gold-outlined, drifts on its own, speeds up with scroll velocity and
 * turns around with the scroll direction.
 */
export default function WorkMarquee({ text }: { text: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const reduce = useReducedMotion();
  const base = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [0, 1000], [0, 3], { clamp: false });
  const x = useTransform(base, (v) => `${wrap(-25, -50, v)}%`);
  const dir = useRef(1);

  useAnimationFrame((_, delta) => {
    if (!inView || reduce) return;
    let move = dir.current * 2.2 * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1;
    else if (f > 0) dir.current = 1;
    move += dir.current * move * Math.abs(f);
    base.set(base.get() + move);
  });

  const row = (
    <div className="flex shrink-0 items-center">
      {[0, 1].map((i) => (
        <span key={i} className="flex items-center">
          <span className="whitespace-nowrap px-6 text-[clamp(1.5rem,3vw,2.4rem)] font-extrabold leading-none tracking-[-0.05em] text-vanilla">{text}</span>
          <span className="size-2.5 shrink-0 rounded-full bg-gold md:size-3" />
          <span className="text-outline whitespace-nowrap px-6 text-[clamp(1.5rem,3vw,2.4rem)] font-medium leading-none tracking-[-0.04em]">{text}</span>
          <span className="size-2.5 shrink-0 rounded-full bg-gold md:size-3" />
        </span>
      ))}
    </div>
  );

  return (
    <div ref={ref} aria-hidden="true" dir="ltr" className="flex overflow-hidden border-y border-vanilla/10 py-5">
      <motion.div className="flex will-change-transform" style={{ x }}>
        {row}
        {row}
        {row}
        {row}
      </motion.div>
    </div>
  );
}
