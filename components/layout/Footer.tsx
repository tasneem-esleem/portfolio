"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useContact } from "@/components/contact/ContactDialog";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import LocalTime from "@/components/ui/LocalTime";
import { LogoMark } from "@/components/ui/Logo";
import Magnetic from "@/components/ui/Magnetic";
import RollText from "@/components/ui/RollText";
import SplitReveal from "@/components/ui/SplitReveal";
import ToolIcon from "@/components/ui/ToolIcon";
import WorkMarquee from "@/components/ui/WorkMarquee";

const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Closes every page (id="contact"): the moving "Let's work together" band,
 * then the call to action, a "right now" card, the ways to reach me, and the
 * footer line, where the logo assembles itself the way it did in the intro.
 */
export default function Footer() {
  const { t } = useLanguage();
  const { scrollTo } = useSmoothScroll();
  const { openContact } = useContact();
  const c = t.contact;
  const year = new Date().getFullYear();

  return (
    <footer id="contact" tabIndex={-1} aria-labelledby="contact-title" className="cv-auto bg-midnight text-vanilla">
      <WorkMarquee text={t.marquee} />

      <div className="container-x grid grid-cols-1 gap-12 py-[clamp(3rem,6vw,4.5rem)] lg:grid-cols-12 lg:gap-8">
        {/* call to action */}
        <div className="min-w-0 lg:col-span-4">
          <p className="eyebrow text-gold">{c.eyebrow}</p>
          <SplitReveal as="h2" id="contact-title" text={c.title} className="mt-4 text-[clamp(1.75rem,2.6vw,2.25rem)] leading-[1.05] tracking-[-0.045em]" />
          <p className="mt-5 max-w-[40ch] text-vanilla/70">{c.body}</p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Magnetic>
              <button type="button" onClick={openContact} aria-haspopup="dialog" className="group inline-flex h-12 items-center gap-2 rounded-xl bg-gold px-6 font-bold text-midnight">
                <RollText>{c.cta}</RollText>
                <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:rotate-45 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
                  <path d="M7 17L17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </Magnetic>
            <span className="flex items-center gap-2 text-sm text-vanilla/70">
              <span className="relative flex size-2">
                <span className="absolute inset-0 animate-ping rounded-full bg-mint opacity-60" />
                <span className="relative size-2 rounded-full bg-mint" />
              </span>
              {c.replies}
            </span>
          </div>
        </div>

        {/* right now */}
        <div className="lg:col-span-4">
          <NowCard />
        </div>

        {/* follow + email */}
        <div className="lg:col-span-4">
          <p className="eyebrow text-gold">{c.follow}</p>
          <ul className="mt-5 flex gap-2.5">
            {c.socials.map((s) => (
              <li key={s.href}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="grid size-13 place-items-center rounded-xl border border-vanilla/10 bg-navy transition-all duration-300 hover:-translate-y-1 hover:rotate-[-6deg] hover:bg-gold hover:text-midnight"
                >
                  {s.label === "GitHub" ? (
                    <ToolIcon name="github" className="size-5" color="currentColor" />
                  ) : (
                    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 110-4.13 2.06 2.06 0 010 4.13zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
                    </svg>
                  )}
                </a>
              </li>
            ))}
          </ul>
          <EmailCopy />
          <p className="mt-4 flex items-center gap-3 ps-4 text-sm text-vanilla/70">
            <svg viewBox="0 0 24 24" className="size-4 text-gold" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" strokeLinecap="round" />
            </svg>
            {c.localTime}: <LocalTime className="font-bold text-vanilla" />
          </p>
        </div>
      </div>

      <div className="container-x">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-vanilla/10 py-7 text-sm text-vanilla/70">
          <p className="flex items-center gap-3">
            <ClosingLogo />
            <span>
              © {year} Tasneem Esleem. {t.footer.rights}
            </span>
          </p>
          <p>{t.footer.made}</p>
          <button type="button" onClick={() => scrollTo("top")} className="group inline-flex items-center gap-1.5 text-vanilla underline-offset-4 hover:underline">
            {t.footer.backToTop}
            <svg viewBox="0 0 24 24" className="size-3.5 transition-transform group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
              <path d="M12 20V4m0 0l-6 6m6-6l6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
    </footer>
  );
}

/** "Right now" card: what I'm doing at the moment, with arrows, dots and autoplay. */
function NowCard() {
  const { t } = useLanguage();
  const c = t.contact;
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = c.now.length;

  useEffect(() => {
    if (paused) return;
    const id = window.setTimeout(() => setI((v) => (v + 1) % n), 5000);
    return () => clearTimeout(id);
  }, [i, paused, n]);

  const item = c.now[i];
  return (
    <div
      className="flex h-full min-h-[290px] flex-col rounded-[1.75rem] border border-vanilla/10 bg-navy p-7 transition-colors duration-500 hover:border-gold/40"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
    >
      <div className="flex items-center justify-between">
        <span className="font-serif text-5xl leading-none text-gold" aria-hidden="true">
          &ldquo;
        </span>
        <div className="flex gap-2" dir="ltr">
          <button type="button" aria-label={c.prev} onClick={() => setI((v) => (v - 1 + n) % n)} className="grid size-11 place-items-center rounded-full border border-vanilla/20 transition-colors hover:border-vanilla">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M19 12H5m6-6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button type="button" aria-label={c.next} onClick={() => setI((v) => (v + 1) % n)} className="grid size-11 place-items-center rounded-full bg-gold text-midnight transition-transform hover:scale-105">
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 12h14m-6-6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>
      </div>
      <div className="relative mt-6 flex-1" aria-live="polite">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.45, ease }}>
            <p className="eyebrow text-gold">
              {c.nowLabel} · {item.title}
            </p>
            <p className="mt-3 text-base leading-relaxed">{item.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-vanilla text-midnight">
            <LogoMark className="h-4 w-auto" />
          </span>
          <span className="leading-tight">
            <span className="block text-sm font-bold">Tasneem Esleem</span>
            <span className="text-xs text-vanilla/60">{t.intro.role}</span>
          </span>
        </div>
        <div className="flex gap-1.5" dir="ltr">
          {c.now.map((_, k) => (
            <motion.span key={k} className="h-1.5 rounded-full" animate={{ width: k === i ? 22 : 6, backgroundColor: k === i ? "var(--gold)" : "rgb(246 239 223 / 0.3)" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Email box with a copy button (feedback in place and to screen readers). */
function EmailCopy() {
  const { t } = useLanguage();
  const c = t.contact;
  const [state, setState] = useState<"idle" | "ok" | "fail">("idle");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(c.email);
      ok = true;
    } catch {
      ok = false;
    }
    setState(ok ? "ok" : "fail");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState("idle"), 2200);
  };

  return (
    <>
      <div className="mt-5 flex items-center gap-3 rounded-2xl border border-vanilla/10 bg-navy p-2 ps-4 transition-colors duration-500 hover:border-gold/40">
        <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </svg>
        <a href={`mailto:${c.email}`} className="min-w-0 flex-1 truncate text-sm font-bold sm:text-[0.95rem]" dir="ltr">
          {c.email}
        </a>
        <button type="button" onClick={copy} className="relative h-10 min-w-[4.5rem] overflow-hidden rounded-xl bg-gold px-4 text-sm font-bold text-midnight shrink-0">
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={state} className="block" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }} transition={{ duration: 0.2 }}>
              {state === "ok" ? c.copied : c.copy}
            </motion.span>
          </AnimatePresence>
        </button>
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {state === "ok" ? c.copied : state === "fail" ? c.copyFailed : ""}
      </span>
      {state === "fail" && <p className="mt-2 text-sm text-gold">{c.copyFailed}</p>}
    </>
  );
}

/** The footer logo assembles itself (like the intro) once it scrolls into view; hovering plays it again. */
function ClosingLogo() {
  const ref = useRef<HTMLSpanElement>(null);
  const seen = useInView(ref, { once: true, margin: "0px 0px -5% 0px" });
  const reduce = useReducedMotion();
  const [take, setTake] = useState(0);
  const busy = useRef(false);

  const replay = () => {
    if (reduce || busy.current) return;
    busy.current = true;
    setTake((k) => k + 1);
    window.setTimeout(() => (busy.current = false), 2600);
  };

  return (
    <span ref={ref} onPointerEnter={replay} className="inline-flex text-vanilla" aria-hidden="true">
      {seen ? <LogoMark key={take} animated={!reduce} className="h-7 w-auto" /> : <LogoMark className="h-7 w-auto opacity-0" />}
    </span>
  );
}
