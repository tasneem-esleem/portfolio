"use client";

import dynamic from "next/dynamic";
import { useLanguage } from "@/components/providers/LanguageProvider";
import Intro from "./Intro";

// The custom scrollbar is client-only chrome.
const ScrollBar = dynamic(() => import("@/components/ui/ScrollBar"), { ssr: false });

/** Overlays above the page: skip link, the welcome intro and the custom scrollbar. */
export default function SiteChrome() {
  const { t } = useLanguage();
  return (
    <>
      <a
        href="#main"
        className="fixed start-4 top-3 z-[95] -translate-y-24 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-midnight transition-transform focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <Intro />
      <ScrollBar />
    </>
  );
}
