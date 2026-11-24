"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { HemBand } from "@/components/tatreez/Patterns";

interface MobileMenuProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  onNavigate: (e: React.MouseEvent<HTMLAnchorElement>, id: string) => void;
  active: string | null;
}

const useIsClient = () =>
  useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

/**
 * Full-screen menu for small screens.
 * The button's two threads cross into a single cross-stitch when open.
 * Focus is trapped inside while open, Escape closes, and focus returns
 * to the button afterwards.
 */
export default function MobileMenu({ open, setOpen, onNavigate, active }: MobileMenuProps) {
  const { t } = useLanguage();
  const { lock } = useSmoothScroll();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, [setOpen]);

  // scroll lock + keyboard handling while open
  useEffect(() => {
    if (!open) return;
    lock(true);
    const first = panelRef.current?.querySelector<HTMLElement>("a, button");
    first?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !panelRef.current || !buttonRef.current) return;
      const items = [
        buttonRef.current,
        ...panelRef.current.querySelectorAll<HTMLElement>("a, button"),
      ];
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

  // close if the viewport grows past the mobile breakpoint
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const onChange = () => mql.matches && setOpen(false);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [setOpen]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    lock(false);
    setOpen(false);
    onNavigate(e, id);
  };

  const thread = { type: "spring", stiffness: 320, damping: 26 } as const;

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t.nav.close : t.nav.menu}
        className={`relative grid size-10 place-items-center rounded-full transition-colors hover:bg-ink/8 md:hidden ${open ? "text-red" : "text-ink"}`}
      >
        <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
          <motion.line
            x1="5" x2="19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
            initial={false}
            animate={open ? { y1: 6, y2: 18 } : { y1: 9, y2: 9 }}
            transition={thread}
          />
          <motion.line
            x1="5" x2="19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
            initial={false}
            animate={open ? { y1: 18, y2: 6 } : { y1: 15, y2: 15 }}
            transition={thread}
          />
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
                className="fixed inset-x-0 bottom-0 top-[var(--nav-h)] z-40 flex flex-col bg-bg md:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.25 } }}
                transition={{ duration: 0.3 }}
              >
                <nav aria-label={t.nav.primary} className="container-x flex-1 pt-10">
                  <motion.ul
                    className="flex flex-col"
                    initial="hidden"
                    animate="shown"
                    variants={{ shown: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } } }}
                  >
                    {t.nav.links.map((link) => (
                      <motion.li
                        key={link.id}
                        variants={{
                          hidden: { opacity: 0, y: 24 },
                          shown: { opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
                        }}
                        className="border-b border-dashed border-line"
                      >
                        <a
                          href={`#${link.id}`}
                          onClick={(e) => handleLink(e, link.id)}
                          aria-current={active === link.id ? "true" : undefined}
                          className="flex items-center justify-between py-5 font-display text-4xl font-semibold"
                        >
                          {link.label}
                          <span
                            aria-hidden="true"
                            className={`text-2xl transition-colors ${active === link.id ? "text-red" : "text-line"}`}
                          >
                            ×
                          </span>
                        </a>
                      </motion.li>
                    ))}
                  </motion.ul>
                  <motion.div
                    className="mt-10 flex items-center gap-4"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1, transition: { delay: 0.35 } }}
                  >
                    <a
                      href={`mailto:${t.contact.email}`}
                      className="text-sm text-muted underline decoration-line underline-offset-4 hover:text-ink"
                    >
                      {t.contact.email}
                    </a>
                  </motion.div>
                </nav>
                <HemBand cell={4} className="mb-6 opacity-80" />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
