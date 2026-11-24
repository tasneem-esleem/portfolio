import { ImageResponse } from "next/og";
import { heroStar, hemTile, stitchPath } from "@/lib/tatreez";

/** Social preview image (Open Graph / Twitter), generated at build time. */
export const alt = "Tasneem Esleem, front-end developer in Gaza";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const star = heroStar(16);
  const cell = 14;
  const hemCell = 4;
  const hem = Array.from({ length: Math.ceil(1200 / (hemTile.width * hemCell)) }, (_, i) =>
    hemTile.red.map((c) => ({ x: c.x + i * hemTile.width, y: c.y })),
  ).flat();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          background: "#17121a",
          color: "#efe8dd",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 80px", width: 700 }}>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>Tasneem</div>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>Esleem</div>
          <div style={{ marginTop: 36, fontSize: 34, color: "#e6a23e" }}>Front-end developer</div>
          <div style={{ marginTop: 10, fontSize: 26, color: "#b4a9b6" }}>React, Next.js, Tailwind CSS. Based in Gaza.</div>
        </div>
        <svg
          width={star.size * cell}
          height={star.size * cell}
          viewBox={`0 0 ${star.size * cell} ${star.size * cell}`}
          style={{ position: "absolute", right: 60, top: 60 }}
        >
          <path d={stitchPath(star.outer, cell)} stroke="#e04b54" strokeWidth={cell * 0.2} strokeLinecap="round" fill="none" />
          <path d={stitchPath(star.inner, cell)} stroke="#e6a23e" strokeWidth={cell * 0.2} strokeLinecap="round" fill="none" />
          <path d={stitchPath(star.rays, cell)} stroke="#e04b54" strokeWidth={cell * 0.2} strokeLinecap="round" fill="none" />
          <path d={stitchPath(star.heart, cell)} stroke="#e04b54" strokeWidth={cell * 0.2} strokeLinecap="round" fill="none" />
        </svg>
        <svg
          width={1200}
          height={hemTile.height * hemCell}
          viewBox={`0 0 1200 ${hemTile.height * hemCell}`}
          style={{ position: "absolute", left: 0, bottom: 24 }}
        >
          <path d={stitchPath(hem, hemCell)} stroke="#e04b54" strokeWidth={hemCell * 0.2} strokeLinecap="round" fill="none" />
        </svg>
      </div>
    ),
    size,
  );
}
