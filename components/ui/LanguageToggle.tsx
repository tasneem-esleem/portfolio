"use client";

import { motion } from "framer-motion";
import { useLanguage } from "@/components/providers/LanguageProvider";

const OPTIONS = [
  { id: "en", label: "EN" },
  { id: "ar", label: "ع" },
] as const;

/** EN | ع switch: both languages visible, a gold thumb slides to the active one. */
export default function LanguageToggle({ className = "" }: { className?: string }) {
  const { t, locale, switchLocale } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => switchLocale()}
      aria-label={t.toggles.languageAria}
      title={t.toggles.languageAria}
      dir="ltr"
      className={`group relative inline-flex h-10 items-center rounded-full border border-vanilla/15 bg-midnight/40 p-1 text-[0.78rem] font-bold text-vanilla backdrop-blur transition-colors hover:border-gold/60 ${className}`}
    >
      {OPTIONS.map((o) => {
        const on = locale === o.id;
        return (
          <span
            key={o.id}
            lang={o.id}
            className={`relative grid h-8 w-9 place-items-center rounded-full transition-colors duration-300 ${on ? "text-midnight" : "text-vanilla/60 group-hover:text-vanilla"} ${o.id === "ar" ? "text-[0.95rem] leading-none" : "tracking-wide"}`}
          >
            {on && (
              <motion.span
                layoutId="lang-thumb"
                className="absolute inset-0 rounded-full bg-gold"
                transition={{ type: "spring", stiffness: 420, damping: 32 }}
              />
            )}
            <span className="relative">{o.label}</span>
          </span>
        );
      })}
    </button>
  );
}
