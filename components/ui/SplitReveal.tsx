"use client";

import { motion, useInView } from "framer-motion";
import { Fragment, useRef, type ElementType } from "react";

interface SplitRevealProps {
  text: string;
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  /** Control playback yourself (e.g. after the preloader). Defaults to "when in view". */
  play?: boolean;
  id?: string;
}

/**
 * Each word rises out of its own mask. Splits by word only, so Arabic letters
 * stay joined. Used on headlines, never on long body copy.
 */
export default function SplitReveal({
  text,
  as: Tag = "span",
  className,
  delay = 0,
  stagger = 0.055,
  play,
  id,
}: SplitRevealProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const show = play ?? inView;
  const words = text.split(" ");

  return (
    <Tag ref={ref} id={id} className={className}>
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-top">
            <motion.span
              className="inline-block will-change-transform"
              initial={{ y: "110%", rotate: 4 }}
              animate={show ? { y: "0%", rotate: 0 } : { y: "110%", rotate: 4 }}
              transition={{ duration: 1.15, ease: [0.16, 1, 0.3, 1], delay: delay + i * stagger }}
            >
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
