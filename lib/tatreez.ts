/**
 * Tatreez stitch engine.
 *
 * Palestinian Tatreez is counted cross-stitch: every motif is a grid of
 * small "×" stitches. Here a motif is a list of grid cells, and each cell
 * becomes one × in an SVG path. Because a path made of many short sub-paths
 * shares one dash pattern, animating `pathLength` from 0 to 1 draws the
 * stitches one after another, like a needle working across the cloth.
 */

export type Cell = { x: number; y: number };

export interface StitchLayer {
  cells: Cell[];
  /** CSS colour, usually a theme variable such as "var(--thread-red)". */
  color: string;
  opacity?: number;
}

/** Converts cells to a single path string of × stitches. */
export function stitchPath(cells: Cell[], size = 10, inset = 0.2): string {
  const p = size * inset;
  const q = size - p;
  let d = "";
  for (const { x, y } of cells) {
    const ox = x * size;
    const oy = y * size;
    // first leg "\" then second leg "/" — the order a real cross-stitch is made
    d += `M${ox + p} ${oy + p}L${ox + q} ${oy + q}M${ox + q} ${oy + p}L${ox + p} ${oy + q}`;
  }
  return d;
}

/** Orders cells from the centre outwards, sweeping by angle, so motifs "bloom". */
export function bloomOrder(cells: Cell[], cx: number, cy: number): Cell[] {
  return [...cells].sort((a, b) => {
    const ra = Math.hypot(a.x - cx, a.y - cy);
    const rb = Math.hypot(b.x - cx, b.y - cy);
    if (Math.abs(ra - rb) > 0.75) return ra - rb;
    return Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx);
  });
}

/** Builds cells from rows of text: any non-space, non-"." char is a stitch. */
export function fromRows(rows: string[], char?: string): Cell[] {
  const cells: Cell[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (char ? c === char : c !== " " && c !== ".") cells.push({ x, y });
    }),
  );
  return cells;
}

/* ------------------------------------------------------------------ */
/* Motifs                                                              */
/* ------------------------------------------------------------------ */

type Pred = (x: number, y: number) => boolean;

/** Cells of the outline of a shape: inside, with at least one 4-neighbour outside. */
function outline(r: number, inside: Pred): Cell[] {
  const cells: Cell[] = [];
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      if (!inside(x, y)) continue;
      if (!inside(x + 1, y) || !inside(x - 1, y) || !inside(x, y + 1) || !inside(x, y - 1))
        cells.push({ x, y });
    }
  return cells;
}

const octagram = (diamond: number, square: number): Pred => (x, y) =>
  Math.abs(x) + Math.abs(y) <= diamond || Math.max(Math.abs(x), Math.abs(y)) <= square;

const shift = (cells: Cell[], dx: number, dy: number) =>
  cells.map((c) => ({ x: c.x + dx, y: c.y + dy }));

/**
 * The hero motif: an eight-pointed star (the "Star of Bethlehem" / qamar of
 * Palestinian embroidery), framed by a stepped diamond and filled with
 * smaller stars. Grid is 2R+1 cells square; returned cells are 0-based.
 */
export function heroStar(R = 16) {
  const outer = outline(R, octagram(R, Math.round(R * 0.66)));
  const inner = outline(R, octagram(Math.round(R * 0.62), Math.round(R * 0.41)));

  // the centre: a solid small diamond with a cross-stitch hole
  const heart: Cell[] = [];
  for (let y = -2; y <= 2; y++)
    for (let x = -2; x <= 2; x++)
      if (Math.abs(x) + Math.abs(y) <= 2 && !(x === 0 && y === 0)) heart.push({ x, y });

  // "rays": diagonal stitch lines between the two stars
  const rays: Cell[] = [];
  const a = Math.round(R * 0.32);
  const b = Math.round(R * 0.5);
  for (let i = a; i <= b; i++) {
    rays.push({ x: i, y: i }, { x: -i, y: i }, { x: i, y: -i }, { x: -i, y: -i });
  }
  // little amber seeds on the axes
  const seeds: Cell[] = [];
  const s1 = Math.round(R * 0.78);
  for (const [x, y] of [
    [0, -s1], [0, s1], [s1, 0], [-s1, 0],
    [0, -4], [0, 4], [4, 0], [-4, 0],
  ])
    seeds.push({ x, y });

  const o = R; // offset to 0-based grid
  return {
    size: 2 * R + 1,
    centre: R,
    outer: bloomOrder(shift(outer, o, o), o, o),
    inner: bloomOrder(shift(inner, o, o), o, o),
    heart: bloomOrder(shift(heart, o, o), o, o),
    rays: bloomOrder(shift(rays, o, o), o, o),
    seeds: shift(seeds, o, o),
  };
}

/** A small 9×9 star used by the preloader, the logo and the cursor. */
export const smallStar = (() => {
  const rows = [
    "....x....",
    "...x.x...",
    "xxx...xxx",
    ".x..x..x.",
    "x..xxx..x",
    ".x..x..x.",
    "xxx...xxx",
    "...x.x...",
    "....x....",
  ];
  return bloomOrder(fromRows(rows), 4, 4);
})();

/**
 * A band of linked diamonds, used for section dividers.
 * `count` diamonds of width 8 cells, height 7 cells.
 */
export function diamondBand(count: number) {
  const tile = [
    "...x....",
    "..x.x...",
    ".x.x.x..",
    "x.xxx.x.",
    ".x.x.x..",
    "..x.x...",
    "...x....",
  ];
  const cells: Cell[] = [];
  const dots: Cell[] = [];
  for (let i = 0; i < count; i++) {
    for (const c of fromRows(tile)) cells.push({ x: c.x + i * 8, y: c.y });
    // small linking stitch between diamonds
    if (i < count - 1) dots.push({ x: i * 8 + 7, y: 3 });
  }
  // draw from left to right like a needle along a hem
  cells.sort((a, b) => a.x - b.x || a.y - b.y);
  return { width: count * 8 - 1, height: 7, cells, dots };
}

/**
 * Hem band: the row of "teeth" with a diamond inside that runs along the
 * hem of a thobe, finished with a running stitch underneath.
 * Returns a single tile; render it inside an SVG <pattern>.
 */
export const hemTile = {
  width: 12,
  height: 9,
  red: fromRows([
    ".....x......",
    "....x.x.....",
    "...x...x....",
    "..x.....x...",
    ".x.......x..",
    "x.........x.",
    "xxxxxxxxxxxx",
    "............",
    ".x.x.x.x.x.x",
  ]),
  amber: fromRows([
    "............",
    "............",
    ".....x......",
    "....x.x.....",
    ".....x......",
    "............",
    "............",
    "............",
    "............",
  ]),
};

/** Diamond lattice tile (16×16) for faint background texture. */
export const latticeTile = (() => {
  const cells: Cell[] = [];
  const n = 16;
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const dx = Math.abs(x - n / 2);
      const dy = Math.abs(y - n / 2);
      if (dx + dy === n / 2) cells.push({ x, y }); // diamond lattice lines
    }
  const centre: Cell[] = [
    { x: 8, y: 7 }, { x: 7, y: 8 }, { x: 8, y: 8 }, { x: 9, y: 8 }, { x: 8, y: 9 },
  ];
  return { size: n, cells, centre };
})();

/** Corner motif for cards: a quarter of a star, 7×7. */
export const cornerMotif = fromRows([
  "xxxx...",
  "x..x...",
  "x.xxx..",
  "xxx.x..",
  "..xx.x.",
  ".....x.",
  "......x",
]);
