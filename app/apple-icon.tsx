import { ImageResponse } from "next/og";
import { smallStar, stitchPath } from "@/lib/tatreez";

/** Home-screen icon for iOS: the stitched star on thobe-black. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const cell = 14;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#17121a",
        }}
      >
        <svg width={9 * cell} height={9 * cell} viewBox={`0 0 ${9 * cell} ${9 * cell}`}>
          <path d={stitchPath(smallStar, cell)} stroke="#e04b54" strokeWidth={cell * 0.24} strokeLinecap="round" fill="none" />
        </svg>
      </div>
    ),
    size,
  );
}
