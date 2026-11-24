"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { content, DEFAULT_LOCALE, dirOf, LOCALE_STORAGE_KEY, type Locale, type SiteContent } from "@/data";

interface LanguageContextValue {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: SiteContent;
  /** Switches language behind a short Tatreez "curtain" fade. */
  switchLocale: (next?: Locale) => void;
  /** True while the curtain is covering the page. */
  switching: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

/** Applies lang/dir to <html> and updates the document title + description. */
function applyLocale(locale: Locale) {
  const html = document.documentElement;
  html.lang = locale;
  html.dir = dirOf(locale);
  document.title = content[locale].meta.title;
  document
    .querySelector('meta[name="description"]')
    ?.setAttribute("content", content[locale].meta.description);
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    /* storage can be unavailable (private mode) — the switch still works */
  }
}

/** How long the curtain takes to cover the page, in ms (matches LanguageCurtain). */
export const CURTAIN_IN_MS = 260;

export function LanguageProvider({ children }: { children: ReactNode }) {
  // SSR always renders English; the stored choice is restored right after hydration
  // (the inline script in layout.tsx has already set lang/dir, and the preloader covers the swap).
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const [switching, setSwitching] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    } catch {
      /* ignore */
    }
    if (stored === "ar" || stored === "en") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time sync from storage after hydration
      setLocale(stored);
      applyLocale(stored);
    }
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const switchLocale = useCallback(
    (next?: Locale) => {
      const target = next ?? (locale === "en" ? "ar" : "en");
      if (target === locale || switching) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        setLocale(target);
        applyLocale(target);
        return;
      }
      setSwitching(true);
      timers.current.push(
        window.setTimeout(() => {
          setLocale(target);
          applyLocale(target);
          // let the new layout paint under the curtain before lifting it
          timers.current.push(window.setTimeout(() => setSwitching(false), 120));
        }, CURTAIN_IN_MS),
      );
    },
    [locale, switching],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, dir: dirOf(locale), t: content[locale], switchLocale, switching }),
    [locale, switchLocale, switching],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
