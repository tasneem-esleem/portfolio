"use client";

import { motion } from "framer-motion";
import { useTheme } from "next-themes";
import { useId, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { useLanguage } from "@/components/providers/LanguageProvider";

/** True only after hydration (theme is unknown on the server). */
const useHydrated = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

type DocWithVT = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

/**
 * Sun / moon toggle. The icon morphs (the moon's bite slides away and the
 * rays grow back), and the new theme spreads from the button in a circle
 * using the View Transitions API where supported.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  const hydrated = useHydrated();
  // unique mask id: the toggle appears in both the nav and the mobile menu
  const maskId = `moon-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const isDark = hydrated ? resolvedTheme !== "light" : true;

  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = isDark ? "light" : "dark";
    const doc = document as DocWithVT;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!doc.startViewTransition || reduce) {
      setTheme(next);
      return;
    }

    // circle origin = centre of the button; radius = distance to the farthest corner
    const r = e.currentTarget.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.style.setProperty("--vt-x", `${x}px`);
    root.style.setProperty("--vt-y", `${y}px`);
    root.style.setProperty("--vt-r", `${radius}px`);

    doc.startViewTransition(() => {
      // apply the class synchronously so the "new" snapshot has the new theme
      root.classList.toggle("dark", next === "dark");
      root.classList.toggle("light", next === "light");
      root.style.colorScheme = next;
      flushSync(() => setTheme(next));
    });
  };

  const label = isDark ? t.toggles.themeToLight : t.toggles.themeToDark;
  const spring = { type: "spring", stiffness: 260, damping: 22 } as const;

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={`group relative grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-ink/8 ${className}`}
    >
      <svg viewBox="0 0 24 24" className="size-[22px]" aria-hidden="true">
        <mask id={maskId}>
          <rect width="24" height="24" fill="white" />
          <motion.circle
            r="7"
            fill="black"
            initial={false}
            animate={isDark ? { cx: 16.5, cy: 7.5 } : { cx: 26, cy: -2 }}
            transition={spring}
          />
        </mask>
        <motion.circle
          cx="12"
          cy="12"
          fill="currentColor"
          mask={`url(#${maskId})`}
          initial={false}
          animate={{ r: isDark ? 8.5 : 5 }}
          transition={spring}
        />
        <motion.g
          stroke="var(--thread-amber)"
          strokeWidth="1.8"
          strokeLinecap="round"
          style={{ originX: "12px", originY: "12px" }}
          initial={false}
          animate={isDark ? { scale: 0, rotate: -90, opacity: 0 } : { scale: 1, rotate: 0, opacity: 1 }}
          transition={spring}
        >
          {/* rays drawn as small cross-stitches around the sun */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
            const rad = (a * Math.PI) / 180;
            const cx = 12 + Math.cos(rad) * 9;
            const cy = 12 + Math.sin(rad) * 9;
            return <line key={a} x1={cx - 1} y1={cy - 1} x2={cx + 1} y2={cy + 1} />;
          })}
        </motion.g>
      </svg>
    </button>
  );
}
