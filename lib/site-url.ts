/**
 * The site's public address (no trailing slash): NEXT_PUBLIC_SITE_URL when set (a custom domain),
 * otherwise Vercel's production URL, otherwise localhost for development.
 * Empty values count as unset.
 */
export function getSiteUrl(): string {
  const custom = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  const url = custom || (vercel ? `https://${vercel}` : "http://localhost:3000");
  return url.replace(/\/+$/, "");
}
