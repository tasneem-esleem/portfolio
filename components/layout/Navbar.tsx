"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import Stitches from "@/components/tatreez/Stitches";
import LanguageToggle from "@/components/ui/LanguageToggle";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { useActiveSection } from "@/lib/hooks";
import { smallStar } from "@/lib/tatreez";
import MobileMenu from "./MobileMenu";

const SECTION_IDS = ["about", "projects", "skills", "contact"] as const;

/**
 * Sticky top navigation.
 * - The active section gets a stitched underline that glides between links.
 * - Hover draws a thin thread under each link from the reading start.
 * - Gains a backdrop and seam once the page scrolls.
 */
export default function Navbar() {
  const { t } = useLanguage();
  const { scrollTo } = useSmoothScroll();
  const active = useActiveSection(SECTION_IDS);
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => setScrolled(v > 12));

  const go = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollTo(id);
    history.replaceState(null, "", id === "top" ? location.pathname : `#${id}`);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] transition-[background-color,box-shadow] duration-500 ${
        scrolled || menuOpen ? "bg-bg/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="container-x flex h-full items-center justify-between gap-6">
        {/* brand */}
        <a
          href="#top"
          onClick={(e) => go(e, "top")}
          aria-label={t.nav.home}
          className="group flex items-center gap-3 rounded-md"
        >
          <span className="transition-transform duration-700 ease-[var(--ease-thread)] group-hover:rotate-90">
            <Stitches
              cols={9}
              rows={9}
              weight={0.22}
              className="size-7"
              layers={[{ cells: smallStar, color: "var(--thread-red)" }]}
            />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            {t.hero.firstName}
            <span className="text-red">.</span>
          </span>
        </a>

        {/* desktop links */}
        <nav aria-label={t.nav.primary} className="hidden md:block">
          <ul className="flex items-center gap-1">
            {t.nav.links.map((link) => {
              const isActive = active === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => go(e, link.id)}
                    aria-current={isActive ? "true" : undefined}
                    className={`group relative block px-3.5 py-2 text-[0.95rem] transition-colors duration-300 ${
                      isActive ? "text-ink" : "text-muted hover:text-ink"
                    }`}
                  >
                    {link.label}
                    {/* hover thread */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3.5 bottom-1 h-px origin-left scale-x-0 bg-ink/40 transition-transform duration-500 ease-[var(--ease-thread)] group-hover:scale-x-100 rtl:origin-right"
                    />
                    {/* active stitch, shared between links */}
                    {isActive && (
                      <motion.span
                        layoutId="nav-active"
                        aria-hidden="true"
                        className="absolute inset-x-3.5 bottom-0.5 h-[3px] rounded-full"
                        style={{
                          backgroundImage:
                            "linear-gradient(90deg, var(--thread-red) 0 5px, transparent 5px 8px)",
                          backgroundSize: "8px 3px",
                        }}
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5">
          <LanguageToggle />
          <ThemeToggle />
          <MobileMenu open={menuOpen} setOpen={setMenuOpen} onNavigate={go} active={active} />
        </div>
      </div>
      {/* seam under the nav once scrolled */}
      <div
        aria-hidden="true"
        className={`seam absolute inset-x-0 bottom-0 transition-opacity duration-500 ${
          scrolled && !menuOpen ? "opacity-100" : "opacity-0"
        }`}
      />
    </header>
  );
}
