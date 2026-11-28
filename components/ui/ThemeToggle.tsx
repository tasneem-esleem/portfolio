"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { flagSwitch, useLanguage } from "@/components/providers/LanguageProvider";

type DocWithVT = Document & { startViewTransition?: (cb: () => void) => { finished: Promise<void> } };
const noop = () => () => {};
/** False on the server and during hydration, true after (the theme is only known on the client). */
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

/**
 * Sun / moon switch: the icon turns, and the page crossfades softly into
 * the other theme (View Transitions); without that API, or with reduced
 * motion, it simply switches.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  const mounted = useMounted();
  const dark = mounted && resolvedTheme === "dark";

  const toggle = () => {
    const next = dark ? "light" : "dark";
    const root = document.documentElement;
    const apply = () => {
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
      flushSync(() => setTheme(next));
      flagSwitch();
    };
    const doc = document as DocWithVT;
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    root.dataset.vt = "theme";
    doc.startViewTransition(apply).finished.finally(() => delete root.dataset.vt);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? t.toggles.toLight : t.toggles.toDark}
      title={dark ? t.toggles.toLight : t.toggles.toDark}
      className={`relative grid size-10 place-items-center overflow-hidden rounded-full border border-vanilla/15 bg-midnight/40 text-vanilla backdrop-blur transition-colors hover:border-gold/60 hover:text-gold ${className}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.svg
          key={dark ? "moon" : "sun"}
          viewBox="0 0 24 24"
          className="size-[1.15rem]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
          animate={{ rotate: 0, scale: 1, opacity: 1 }}
          exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {dark ? (
            <path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" fill="currentColor" stroke="none" />
          ) : (
            <>
              <circle cx="12" cy="12" r="4" fill="var(--gold)" stroke="var(--gold)" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </>
          )}
        </motion.svg>
      </AnimatePresence>
    </button>
  );
}
