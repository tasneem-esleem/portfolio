import "server-only";

/**
 * The visitor's IP. On Vercel, `x-real-ip` and `x-forwarded-for` are set by Vercel's edge
 * (a client can't spoof them there). If this app is ever self-hosted, put it behind a proxy
 * that overwrites these headers, or rate limits could be dodged.
 */
export function clientIpFrom(h: Headers): string | null {
  const real = h.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || null;
}
