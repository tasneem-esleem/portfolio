import { ImageResponse } from "next/og";

/** Home-screen icon for iOS: the logo mark on night green. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0a1a31" }}>
        <svg width="140" height="73" viewBox="0 0 507 262">
          <path d="M10 55 C10 26 32 5 64 5 H425 V55 Z" fill="#f6efdf" />
          <path d="M155 55 H205 V255 H186 C168 255 155 242 155 224 Z" fill="#f6efdf" />
          <path d="M352 100 H497 C497 124 480 142 456 142 H374 Z" fill="#f6efdf" />
          <path d="M392 190 H497 C497 226 474 255 438 255 H420 Z" fill="#f6efdf" />
          <path d="M0 0 L0 128 L31 98 L55 148 L77 138 L54 90 L96 90 Z" fill="#f6efdf" transform="translate(262 88) rotate(-14) scale(1.08)" />
          <rect x="447" y="5" width="50" height="50" fill="#f5c542" />
        </svg>
      </div>
    ),
    size,
  );
}
