"use client";

import { useId, useMemo } from "react";
import { diamondBand, hemTile, latticeTile, stitchPath } from "@/lib/tatreez";
import Stitches from "./Stitches";

/** Safe id for SVG url(#…) references. */
const useSvgId = (prefix: string) => `${prefix}-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

/**
 * Hem band: the repeating border found along the hem of an embroidered
 * thobe. Rendered as an SVG <pattern>, so it tiles to any width for free.
 */
export function HemBand({ cell = 3, className = "" }: { cell?: number; className?: string }) {
  const id = useSvgId("hem");
  const w = hemTile.width * cell;
  const h = hemTile.height * cell;
  const red = useMemo(() => stitchPath(hemTile.red, cell), [cell]);
  const amber = useMemo(() => stitchPath(hemTile.amber, cell), [cell]);

  return (
    <svg aria-hidden="true" focusable="false" className={`block w-full ${className}`} height={h}>
      <defs>
        <pattern id={id} width={w} height={h} patternUnits="userSpaceOnUse">
          <g fill="none" strokeLinecap="round" strokeWidth={cell * 0.2}>
            <path d={red} stroke="var(--thread-red)" />
            <path d={amber} stroke="var(--thread-amber)" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height={h} fill={`url(#${id})`} />
    </svg>
  );
}

/** Faint diamond lattice used as a background texture behind the hero. */
export function Lattice({ cell = 6, className = "" }: { cell?: number; className?: string }) {
  const id = useSvgId("lattice");
  const size = latticeTile.size * cell;
  const lines = useMemo(() => stitchPath(latticeTile.cells, cell), [cell]);
  const centre = useMemo(() => stitchPath(latticeTile.centre, cell), [cell]);

  return (
    <svg aria-hidden="true" focusable="false" className={className} width="100%" height="100%">
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">
          <g fill="none" strokeLinecap="round" strokeWidth={cell * 0.18}>
            <path d={lines} stroke="var(--line)" />
            <path d={centre} stroke="var(--thread-red)" opacity="0.35" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

const BAND = diamondBand(7);

/**
 * Section divider: a short band of linked diamonds stitched in when it
 * scrolls into view, with a running stitch leading away on both sides.
 */
export function TatreezDivider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`container-x flex items-center gap-5 ${className}`}>
      <span className="seam flex-1" />
      <Stitches
        cols={BAND.width}
        rows={BAND.height}
        draw="inView"
        weight={0.2}
        className="h-4 w-auto shrink-0 sm:h-5"
        layers={[
          { cells: BAND.cells, color: "var(--thread-red)", duration: 1.4 },
          { cells: BAND.dots, color: "var(--thread-amber)", delay: 1.1, duration: 0.4 },
        ]}
      />
      <span className="seam flex-1" />
    </div>
  );
}
