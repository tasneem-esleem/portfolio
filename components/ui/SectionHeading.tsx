"use client";

import { motion } from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Section title: the heading rises from behind a mask, then a running
 * stitch draws out towards the reading end of the line.
 */
export default function SectionHeading({
  id,
  title,
  intro,
}: {
  id: string;
  title: string;
  intro?: string;
}) {
  return (
    <motion.header
      className="mb-12 md:mb-16"
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, margin: "0px 0px -15% 0px" }}
    >
      <div className="flex items-center gap-6">
        <h2
          id={id}
          className="overflow-hidden pb-[0.12em] -mb-[0.12em] text-[clamp(2.25rem,4.6vw,3.4rem)] tracking-[-0.015em]"
        >
          <motion.span
            className="inline-block"
            variants={{ hidden: { y: "105%" }, shown: { y: 0, transition: { duration: 0.85, ease: EASE } } }}
          >
            {title}
          </motion.span>
        </h2>
        <motion.span
          aria-hidden="true"
          className="seam mt-2 max-w-72 flex-1 origin-left rtl:origin-right"
          variants={{
            hidden: { scaleX: 0 },
            shown: { scaleX: 1, transition: { duration: 1.1, delay: 0.25, ease: [0.65, 0, 0.35, 1] } },
          }}
        />
      </div>
      {intro && (
        <motion.p
          className="mt-5 max-w-[56ch] text-muted"
          variants={{
            hidden: { opacity: 0, y: 12 },
            shown: { opacity: 1, y: 0, transition: { duration: 0.7, delay: 0.2, ease: EASE } },
          }}
        >
          {intro}
        </motion.p>
      )}
    </motion.header>
  );
}
