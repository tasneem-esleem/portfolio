"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useMemo } from "react";
import { stitchPath, type Cell } from "@/lib/tatreez";

export interface StitchLayerProps {
  cells: Cell[];
  /** CSS colour, e.g. "var(--thread-red)". */
  color: string;
  opacity?: number;
  /** Seconds before this layer starts stitching. */
  delay?: number;
  /** Seconds this layer takes to stitch. */
  duration?: number;
}

interface StitchesProps {
  /** Grid width in cells. */
  cols: number;
  /** Grid height in cells. */
  rows: number;
  layers: StitchLayerProps[];
  /** "mount": stitch on first render. "inView": stitch when scrolled into view. false: static. */
  draw?: "mount" | "inView" | false;
  /** Stroke width relative to a cell (0–1). */
  weight?: number;
  className?: string;
  /** Accessible description. Omit for purely decorative use. */
  label?: string;
  preserveAspectRatio?: string;
  /** With draw="mount": hold the animation until this turns true. */
  play?: boolean;
}

const CELL = 10;

/**
 * Renders cross-stitch layers as SVG and optionally "stitches" them in
 * with a stroke-drawing animation (one path per layer, so it stays cheap).
 */
export default function Stitches({
  cols,
  rows,
  layers,
  draw = false,
  weight = 0.17,
  className,
  label,
  preserveAspectRatio,
  play = true,
}: StitchesProps) {
  const reduce = useReducedMotion();
  const paths = useMemo(() => layers.map((l) => stitchPath(l.cells, CELL)), [layers]);
  const animated = draw && !reduce;

  return (
    <svg
      viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      preserveAspectRatio={preserveAspectRatio}
      fill="none"
      strokeLinecap="round"
      strokeWidth={CELL * weight}
    >
      {layers.map((layer, i) => {
        const transition = {
          pathLength: {
            duration: layer.duration ?? 1.6,
            delay: layer.delay ?? 0,
            ease: [0.65, 0, 0.35, 1] as const,
          },
          opacity: { duration: 0.01, delay: layer.delay ?? 0 },
        };
        const target = { pathLength: 1, opacity: layer.opacity ?? 1 };

        if (!animated) {
          return (
            <path key={i} d={paths[i]} stroke={layer.color} opacity={layer.opacity ?? 1} />
          );
        }
        return (
          <motion.path
            key={i}
            d={paths[i]}
            stroke={layer.color}
            initial={{ pathLength: 0, opacity: 0 }}
            {...(draw === "mount"
              ? { animate: play ? target : { pathLength: 0, opacity: 0 } }
              : { whileInView: target, viewport: { once: true, margin: "0px 0px -10% 0px" } })}
            transition={transition}
          />
        );
      })}
    </svg>
  );
}
