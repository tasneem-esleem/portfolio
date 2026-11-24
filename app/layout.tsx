import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, IBM_Plex_Sans_Arabic, Reem_Kufi } from "next/font/google";
import Providers from "@/components/providers/Providers";
import en from "@/data/en";
import { LOCALE_STORAGE_KEY } from "@/data";
import "./globals.css";

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* Reem Kufi: geometric Kufic display face (Arabic + Latin) that sits  */
/* naturally on the same square grid as the Tatreez stitches.          */
/* IBM Plex Sans + IBM Plex Sans Arabic: matched text faces.           */
/* ------------------------------------------------------------------ */
const kufi = Reem_Kufi({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-kufi",
  display: "swap",
});

const plex = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex",
  display: "swap",
});

const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-ar",
  display: "swap",
});

/* ------------------------------------------------------------------ */
/* SEO                                                                 */
/* Set NEXT_PUBLIC_SITE_URL in Vercel once you have a custom domain.   */
/* ------------------------------------------------------------------ */
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: en.meta.title,
  description: en.meta.description,
  applicationName: "Tasneem Esleem",
  authors: [{ name: "Tasneem Esleem", url: "https://github.com/tasneem-esleem" }],
  keywords: [
    "Tasneem Esleem",
    "تسنيم اسليم",
    "front-end developer",
    "React",
    "Next.js",
    "Tailwind CSS",
    "Gaza",
    "portfolio",
  ],
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Tasneem Esleem",
    title: en.meta.title,
    description: en.meta.description,
    locale: "en_US",
    alternateLocale: ["ar_PS"],
  },
  twitter: {
    card: "summary_large_image",
    title: en.meta.title,
    description: en.meta.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#17121a" },
    { media: "(prefers-color-scheme: light)", color: "#f1ece2" },
  ],
};

/**
 * Runs before first paint: restores the saved language so <html lang/dir>
 * are right immediately (next-themes injects the equivalent for the theme).
 */
const localeScript = `(function(){try{var l=localStorage.getItem('${LOCALE_STORAGE_KEY}');if(l==='ar'||l==='en'){var h=document.documentElement;h.lang=l;h.dir=l==='ar'?'rtl':'ltr';}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${kufi.variable} ${plex.variable} ${plexArabic.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeScript }} />
        {/* Without JavaScript, skip the preloader so content is never hidden. */}
        <noscript>
          <style>{`[data-preloader]{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
