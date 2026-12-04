"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";

interface ScrollApi {
  /** Smoothly scrolls to a section id (with or without "#") or a pixel offset. */
  scrollTo: (target: string | number, opts?: { immediate?: boolean }) => void;
  /** Locks / unlocks page scrolling (used by the mobile menu). */
  lock: (locked: boolean) => void;
}

const ScrollContext = createContext<ScrollApi>({ scrollTo: () => {}, lock: () => {} });

/** Height of the sticky nav, kept in sync with `--nav-h` in globals.css. */
const NAV_OFFSET = 0;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Lenis smooth scrolling (skipped entirely when the user prefers reduced motion).
 * Exposes `useSmoothScroll()` so nav links glide to sections and land below the nav.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  // a new page starts at the top
  useEffect(() => {
    lenisRef.current?.scrollTo(0, { immediate: true, force: true });
  }, [pathname]);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    // lerp-based: follows the wheel closely (light), just without the jumps
    const lenis = new Lenis({
      lerp: 0.14,
      wheelMultiplier: 1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let frame = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      frame = requestAnimationFrame(raf);
    };
    frame = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(frame);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollTo = useCallback<ScrollApi["scrollTo"]>((target, opts) => {
    const el =
      typeof target === "string" ? document.getElementById(target.replace(/^#/, "")) : null;
    const lenis = lenisRef.current;
    const offset = el && el.id !== "top" ? -NAV_OFFSET + 1 : 0;
    // lay out every section for real first, so the target's position is exact (see .cv-auto)
    document.documentElement.classList.add("cv-off");

    if (lenis) {
      // Lenis already honours the sections' CSS `scroll-margin-top`, so no extra offset here.
      lenis.scrollTo(el ?? (typeof target === "number" ? target : 0), {
        immediate: opts?.immediate,
      });
    } else {
      const top = el
        ? el.getBoundingClientRect().top + window.scrollY + offset
        : typeof target === "number"
          ? target
          : 0;
      window.scrollTo({
        top,
        behavior: prefersReducedMotion() || opts?.immediate ? "auto" : "smooth",
      });
    }

    // move keyboard focus to the section so tabbing continues from there
    if (el) {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
      el.focus({ preventScroll: true });
    }
  }, []);

  const lock = useCallback<ScrollApi["lock"]>((locked) => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (locked) lenis.stop();
      else lenis.start();
    }
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, []);

  const api = useMemo(() => ({ scrollTo, lock }), [scrollTo, lock]);

  return <ScrollContext.Provider value={api}>{children}</ScrollContext.Provider>;
}

export const useSmoothScroll = () => useContext(ScrollContext);
