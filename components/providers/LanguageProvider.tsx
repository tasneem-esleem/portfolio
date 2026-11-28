"use client";

import { flushSync } from "react-dom";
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
  /** Switches language with a short crossfade (instant with reduced motion). */
  switchLocale: (next?: Locale) => void;
}

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void>; skipTransition?: () => void };
};

/** Sets data-switching on <html> briefly: a thin gold line sweeps the top (see globals.css). */
export function flagSwitch() {
  const root = document.documentElement;
  delete root.dataset.switching;
  void root.offsetWidth; // restart the line if switching again quickly
  root.dataset.switching = "";
  window.clearTimeout(Number(root.dataset.switchTimer || 0));
  root.dataset.switchTimer = String(window.setTimeout(() => delete root.dataset.switching, 800));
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

export function LanguageProvider({ children }: { children: ReactNode }) {
  // SSR always renders English; the stored choice is restored right after hydration
  // (the inline script in layout.tsx has already set lang/dir, and the preloader covers the swap).
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);
  const busy = useRef(false);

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
  }, []);

  const switchLocale = useCallback(
    (next?: Locale) => {
      const target = next ?? (locale === "en" ? "ar" : "en");
      if (target === locale || busy.current) return;
      const doc = document as DocWithVT;
      const swap = () => {
        applyLocale(target);
        flushSync(() => setLocale(target));
        flagSwitch();
      };
      if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        swap();
        return;
      }
      // the new page eases in from its reading direction, the old one eases out the other way
      const root = document.documentElement;
      root.style.setProperty("--vt-shift", target === "ar" ? "-16px" : "16px");
      root.dataset.vt = "lang";
      busy.current = true;
      doc.startViewTransition(swap).finished.finally(() => {
        delete root.dataset.vt;
        busy.current = false;
      });
    },
    [locale],
  );

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, dir: dirOf(locale), t: content[locale], switchLocale }),
    [locale, switchLocale],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}


export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
