import type { Metadata, Viewport } from "next";
import { Caveat, JetBrains_Mono, Plus_Jakarta_Sans, Readex_Pro } from "next/font/google";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import SiteChrome from "@/components/layout/SiteChrome";
import Providers from "@/components/providers/Providers";
import en from "@/data/en";
import { LOCALE_STORAGE_KEY } from "@/data";
import "./globals.css";

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* Plus Jakarta Sans: headings + text (Latin). Readex Pro: Arabic.     */
/* JetBrains Mono: code cards and labels. Caveat: the handwritten note.*/
/* ------------------------------------------------------------------ */
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const readex = Readex_Pro({ subsets: ["arabic", "latin"], variable: "--font-readex", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });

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
    { media: "(prefers-color-scheme: dark)", color: "#0a1a31" },
    { media: "(prefers-color-scheme: light)", color: "#0a1a31" },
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
      className={`${jakarta.variable} ${readex.variable} ${jetbrains.variable} ${caveat.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: localeScript }} />
        {/* Without JavaScript, skip the preloader so content is never hidden. */}
        <noscript>
          <style>{`[data-intro]{display:none!important}`}</style>
        </noscript>
      </head>
      <body>
        <Providers>
          <SiteChrome />
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
