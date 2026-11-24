"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

/**
 * Scroll-triggered reveal. Children fade in and rise a short distance once.
 * With reduced motion, MotionConfig strips the movement and keeps the fade.
 * Use <Reveal stagger> around several <RevealItem>s for a cascade.
 */

const container: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  shown: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  }),
};

interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Stagger direct <RevealItem> children instead of revealing as one block. */
  stagger?: boolean;
  as?: "div" | "ul" | "ol" | "dl" | "section";
  delay?: number;
}

export function Reveal({ children, className, stagger, as = "div", delay = 0 }: RevealProps) {
  const Comp = motion[as];
  return (
    <Comp
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      variants={stagger ? container : item}
      custom={delay}
    >
      {children}
    </Comp>
  );
}

export function RevealItem({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "p" | "span";
}) {
  const Comp = motion[as];
  return (
    <Comp className={className} variants={item}>
      {children}
    </Comp>
  );
}
