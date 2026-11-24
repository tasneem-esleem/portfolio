"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";

/** Shows the *other* language's name and switches to it. */
export default function LanguageToggle({ className = "" }: { className?: string }) {
  const { t, locale, switchLocale } = useLanguage();
  const other = locale === "en" ? "ar" : "en";

  return (
    <button
      type="button"
      onClick={() => switchLocale()}
      aria-label={t.toggles.languageAria}
      title={t.toggles.languageAria}
      lang={other}
      className={`relative inline-flex h-10 min-w-10 items-center justify-center rounded-full border border-line px-3.5 text-[0.95rem] font-medium text-ink transition-colors hover:border-red hover:text-red ${
        other === "ar" ? "font-arabic" : "font-sans"
      } ${className}`}
    >
      {t.toggles.language}
    </button>
  );
}
