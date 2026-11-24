/**
 * Generates the placeholder project images in /public/images.
 * Replace each JPG with a real screenshot (same file name, ideally 1600×1000).
 *
 *   node scripts/generate-placeholders.mjs
 */
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const W = 1600;
const H = 1000;
const out = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "images");
mkdirSync(out, { recursive: true });

const stitch = (x, y, s) => {
  const p = s * 0.2, q = s - p;
  return `M${x + p} ${y + p}L${x + q} ${y + q}M${x + q} ${y + p}L${x + p} ${y + q}`;
};

/** Row of linked diamonds along the bottom edge. */
const hem = (color) => {
  const s = 10, tile = ["...x....", "..x.x...", ".x.x.x..", "x.xxx.x.", ".x.x.x..", "..x.x...", "...x...."];
  let d = "";
  for (let i = 0; i * 8 * s < W; i++)
    tile.forEach((row, y) => [...row].forEach((c, x) => c === "x" && (d += stitch((i * 8 + x) * s, H - 110 + y * s, s))));
  return `<path d="${d}" stroke="${color}" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.8"/>`;
};

const dots = (color) =>
  `<defs><pattern id="aida" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1.4" fill="${color}"/></pattern></defs><rect width="${W}" height="${H}" fill="url(#aida)"/>`;

/** Small file-name tag so it's obvious which file to replace. */
const label = (file, ink) => `
  <text x="${W / 2}" y="${H - 160}" text-anchor="middle" font-family="Segoe UI, Helvetica, Arial, sans-serif" font-size="30" fill="${ink}" opacity="0.55">Placeholder: public/images/${file}</text>`;

const art = {
  /** topographic contours rising to a summit */
  masar: () => {
    let s = "";
    for (let i = 0; i < 14; i++) {
      const rx = 80 + i * 48, ry = 50 + i * 30;
      s += `<ellipse cx="1180" cy="430" rx="${rx}" ry="${ry}" fill="none" stroke="#e6a23e" stroke-width="2" opacity="${0.9 - i * 0.055}" transform="rotate(${-8 + i} 1180 430)"/>`;
    }
    return s + `<circle cx="1180" cy="430" r="10" fill="#e04b54"/>`;
  },
  /** stacked lesson cards */
  "learn-smart": () =>
    [0, 1, 2].map((i) => `<rect x="${980 + i * 40}" y="${200 + i * 70}" width="420" height="260" rx="22" fill="#2f2b52" stroke="#8f86d6" stroke-width="2" opacity="${0.55 + i * 0.2}"/>`).join("") +
    `<rect x="1100" y="420" width="220" height="16" rx="8" fill="#e6a23e"/><rect x="1100" y="460" width="160" height="16" rx="8" fill="#8f86d6"/>`,
  /** product tiles */
  "e-commerce": () => {
    let s = "";
    for (let r = 0; r < 2; r++)
      for (let c = 0; c < 3; c++)
        s += `<rect x="${900 + c * 190}" y="${180 + r * 250}" width="160" height="210" rx="18" fill="#3a2329" stroke="#e04b54" stroke-width="2" opacity="${0.6 + (r + c) * 0.1}"/><circle cx="${980 + c * 190}" cy="${260 + r * 250}" r="42" fill="#e6a23e" opacity="0.7"/>`;
    return s;
  },
  /** connected nodes: graduates and business owners */
  rave: () => {
    const pts = [[1000, 250], [1250, 200], [1400, 400], [1150, 480], [960, 560], [1320, 640]];
    let s = "";
    pts.forEach(([x, y], i) => pts.slice(i + 1).forEach(([x2, y2]) => (s += `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="#7aa2ff" stroke-width="1.5" opacity="0.35"/>`)));
    pts.forEach(([x, y], i) => (s += `<circle cx="${x}" cy="${y}" r="${i % 2 ? 26 : 18}" fill="${i % 2 ? "#e6a23e" : "#e04b54"}"/>`));
    return s;
  },
  /** a glowing egg in a forest of stitched trees */
  "enchanted-forest": () => {
    let s = `<defs><radialGradient id="glow"><stop offset="0" stop-color="#f6c66b" stop-opacity="0.9"/><stop offset="1" stop-color="#f6c66b" stop-opacity="0"/></radialGradient></defs>
      <circle cx="1180" cy="520" r="300" fill="url(#glow)"/>
      <ellipse cx="1180" cy="540" rx="92" ry="120" fill="#f3e3c3"/>`;
    for (let i = 0; i < 9; i++) {
      const x = 820 + i * 95, h = 260 + ((i * 53) % 140);
      s += `<path d="M${x} ${760 - h}L${x + 70} 760H${x - 70}Z" fill="#1f3a2b" opacity="${0.55 + (i % 3) * 0.15}"/>`;
    }
    return s;
  },
};

const themes = {
  masar: { bg: "#1b2a2a", ink: "#efe8dd", dot: "#2b3d3c", hem: "#e04b54" },
  "learn-smart": { bg: "#1f1d36", ink: "#efe8dd", dot: "#2c2a4a", hem: "#e6a23e" },
  "e-commerce": { bg: "#24161a", ink: "#efe8dd", dot: "#351f25", hem: "#e6a23e" },
  rave: { bg: "#161b28", ink: "#efe8dd", dot: "#222a3c", hem: "#e04b54" },
  "enchanted-forest": { bg: "#0f1913", ink: "#f3e3c3", dot: "#1b2a20", hem: "#e6a23e" },
};

for (const [name, t] of Object.entries(themes)) {
  const file = `${name}.jpg`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
    <rect width="${W}" height="${H}" fill="${t.bg}"/>
    ${dots(t.dot)}
    <g transform="translate(-380 0)">${art[name]()}</g>
    ${label(file, t.ink)}
    ${hem(t.hem)}
  </svg>`;
  await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(join(out, file));
  console.log("wrote", file);
}
