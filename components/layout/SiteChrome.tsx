"use client";

import dynamic from "next/dynamic";
import { useLanguage } from "@/components/providers/LanguageProvider";
import LanguageCurtain from "@/components/ui/LanguageCurtain";
import Preloader from "@/components/ui/Preloader";

// The custom cursor is desktop-only polish, so it loads after the page is interactive.
const CustomCursor = dynamic(() => import("@/components/ui/CustomCursor"), { ssr: false });

/** Overlays that sit above the page: skip link, preloader, language curtain, cursor. */
export default function SiteChrome() {
  const { t } = useLanguage();
  return (
    <>
      <a
        href="#main"
        className="fixed start-4 top-3 z-[95] -translate-y-24 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-bg transition-transform focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <Preloader />
      <LanguageCurtain />
      <CustomCursor />
    </>
  );
}
