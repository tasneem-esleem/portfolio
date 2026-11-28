"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useIntro } from "@/components/providers/IntroProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import LanguageToggle from "@/components/ui/LanguageToggle";
import ThemeToggle from "@/components/ui/ThemeToggle";
import Logo from "@/components/ui/Logo";
import RollText from "@/components/ui/RollText";
import { useActiveSection } from "@/lib/hooks";
import MobileMenu from "./MobileMenu";

const IDS = ["about", "services", "skills", "projects", "contact"] as const;

/**
 * Top bar from the mockup: logo, section links (active one underlined in
 * gold), language switch and the gold "Hire Me" button. Transparent over
 * the hero, a blurred dark bar once you scroll; hides on the way down.
 */
export default function Navbar() {
  const { t } = useLanguage();
  const { ready } = useIntro();
  const { scrollTo } = useSmoothScroll();
  const path = usePathname();
  const router = useRouter();
  const onHome = path === "/";
  const active = useActiveSection(IDS);
  const current = onHome ? (active ? `#${active}` : "#top") : null;
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (v) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(v > 24);
    setHidden(v > prev && v > 400);
  });

  /** Section links scroll on the home page and navigate home from other pages. */
  const go = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMenuOpen(false);
    if (onHome) scrollTo(href.slice(1));
    else router.push(`/${href}`);
  };

  const solid = scrolled || !onHome || menuOpen;

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-50 text-vanilla"
      initial={{ y: "-100%" }}
      animate={{ y: !ready || (hidden && !menuOpen) ? "-110%" : "0%" }}
      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1], delay: ready && !scrolled ? 0.6 : 0 }}
    >
      <div
        className={`transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
          solid ? "bg-midnight/80 shadow-[0_10px_30px_-18px_rgb(0_0_0/0.6)] backdrop-blur-xl" : "bg-transparent"
        }`}
      >
        <div className={`container-x flex items-center justify-between gap-6 transition-[height] duration-500 ${solid ? "h-[70px]" : "h-[var(--nav-h)]"}`}>
          <Link href="/" aria-label={t.nav.home} className="relative z-[60]" onClick={(e) => onHome && go(e, "#top")}>
            <Logo compact />
          </Link>

          <nav aria-label={t.nav.primary} className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {t.nav.links.map((l) => {
                const on = current === l.href;
                return (
                  <li key={l.href}>
                    <a
                      href={l.href}
                      onClick={(e) => go(e, l.href)}
                      aria-current={on ? "true" : undefined}
                      className={`group relative block py-2 text-[0.95rem] leading-normal transition-colors rtl:py-1.5 rtl:leading-[1.45] ${on ? "text-vanilla" : "text-vanilla/70 hover:text-vanilla"}`}
                    >
                      <RollText>{l.label}</RollText>
                      {on && (
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute inset-x-0 bottom-0.5 h-0.5 rounded-full bg-gold rtl:bottom-0"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="relative z-[60] flex items-center gap-2.5">
            <ThemeToggle />
            <LanguageToggle />
            <a
              href="#contact"
              onClick={(e) => go(e, "#contact")}
              className="group hidden h-11 items-center gap-2 rounded-xl bg-gold px-5 text-sm font-bold text-midnight transition-transform hover:-translate-y-0.5 sm:inline-flex"
            >
              <RollText>{t.nav.hire}</RollText>
              <svg viewBox="0 0 24 24" className="size-3.5 transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                <path d="M7 17L17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
            <MobileMenu open={menuOpen} setOpen={setMenuOpen} current={current} onNavigate={go} />
          </div>
        </div>
      </div>
    </motion.header>
  );
}
