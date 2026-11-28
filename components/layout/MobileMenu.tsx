"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

interface MobileMenuProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  current: string | null;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

const useIsClient = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/**
 * Full-screen menu below the large breakpoint: a dark panel that wipes down,
 * links rising one by one. Focus is trapped while open, Escape closes.
 */
export default function MobileMenu({ open, setOpen, current, onNavigate }: MobileMenuProps) {
  const { t } = useLanguage();
  const { lock } = useSmoothScroll();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, [setOpen]);

  useEffect(() => {
    if (!open) return;
    lock(true);
    panelRef.current?.querySelector<HTMLElement>("a")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current || !buttonRef.current) return;
      const items = [buttonRef.current, ...panelRef.current.querySelectorAll<HTMLElement>("a, button")];
      const i = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? items.length - 1 : i - 1) : (i + 1) % items.length;
      e.preventDefault();
      items[next].focus();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      lock(false);
    };
  }, [open, lock, close]);

  useEffect(() => {
    const mql = window.matchMedia("(min-width: 1024px)");
    const onChange = () => mql.matches && setOpen(false);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [setOpen]);

  const spring = { type: "spring", stiffness: 320, damping: 26 } as const;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t.nav.close : t.nav.menu}
        className="grid size-11 place-items-center rounded-xl border border-vanilla/15 text-vanilla lg:hidden"
      >
        <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
          <motion.line x1="5" x2="19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" initial={false} animate={open ? { y1: 6, y2: 18 } : { y1: 9, y2: 9 }} transition={spring} />
          <motion.line x1="5" x2="19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" initial={false} animate={open ? { y1: 18, y2: 6 } : { y1: 15, y2: 15 }} transition={spring} />
        </svg>
      </button>

      {isClient &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                id="mobile-menu"
                role="dialog"
                aria-modal="true"
                aria-label={t.nav.primary}
                className="fixed inset-0 z-40 flex flex-col justify-between bg-midnight px-6 pb-8 pt-[calc(var(--nav-h)+2rem)] text-vanilla lg:hidden"
                initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
                animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ clipPath: "inset(0% 0% 100% 0%)", transition: { duration: 0.5, ease: [0.76, 0, 0.24, 1] } }}
                transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
              >
                <nav aria-label={t.nav.primary}>
                  <ul>
                    {t.nav.links.map((l, i) => (
                      <li key={l.href} className="overflow-hidden border-b border-vanilla/10">
                        <motion.a
                          href={l.href}
                          onClick={(e) => onNavigate(e, l.href)}
                          aria-current={current === l.href ? "true" : undefined}
                          className="flex items-center justify-between py-3 text-[clamp(1.9rem,8vw,2.6rem)] font-extrabold tracking-tight"
                          initial={{ y: "110%" }}
                          animate={{ y: "0%" }}
                          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.2 + i * 0.05 }}
                        >
                          {l.label}
                          {current === l.href && <span aria-hidden="true" className="size-2.5 bg-gold" />}
                        </motion.a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <motion.div className="flex flex-col gap-3 text-sm" initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.5 } }}>
                  <a href={`mailto:${t.contact.email}`} className="text-base text-gold underline underline-offset-4" dir="ltr">
                    {t.contact.email}
                  </a>
                  <div className="flex gap-6 text-vanilla/70">
                    {t.contact.socials.map((s) => (
                      <a key={s.href} href={s.href} target="_blank" rel="noreferrer">
                        {s.label}
                      </a>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
