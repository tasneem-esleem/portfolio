import { ImageResponse } from "next/og";

/** Social preview image (Open Graph / Twitter), generated at build time. */
export const alt = "Tasneem Esleem, front-end developer in Gaza";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          background: "#0a1a31",
          color: "#f6efdf",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#f5c542" }}>
          <span>Front-end developer</span>
          <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ width: 14, height: 14, borderRadius: 7, background: "#f5c542" }} />
            Gaza, Palestine
          </span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 0.86 }}>
          <span style={{ fontSize: 190, fontWeight: 800, letterSpacing: -10 }}>Tasneem</span>
          <span style={{ fontSize: 190, fontWeight: 800, letterSpacing: -10, alignSelf: "flex-end", color: "#f5c542" }}>
            Esleem
          </span>
        </div>
      </div>
    ),
    size,
  );
}
