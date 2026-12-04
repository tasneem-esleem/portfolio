"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { useIntro } from "@/components/providers/IntroProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { LogoMark } from "@/components/ui/Logo";

/* Timeline in seconds. Deliberately unhurried: every step gets time to land. */
const PACE = 1.2; // logo assembly (1 = fast original); the click lands at ~2.3s
const NAME_AT = 2.6; // the name rises in under the logo
const ROLE_AT = 3.3; // "Front-End Developer" starts typing
const ROLE_CHAR_MS = 65; // slow, one letter at a time
const BIO_GAP = 0.35; // pause between the role and the bio
const BIO_WORD_S = 0.07; // bio fades in word by word
const HOLD_S = 1.2; // stay on the finished screen before entering

/**
 * Welcome screen shown on every visit before the portfolio, all centred:
 *   1. the logo assembles piece by piece, and its own cursor "clicks" it alive,
 *   2. the name rises in,
 *   3. "Front-End Developer" types itself slowly under it,
 *   4. the short bio fades in word by word,
 *   5. a pause, then the screen lifts away into the page.
 * Skippable (button, Esc, Enter, or a click). Skipped for reduced motion.
 */
export default function Intro() {
  const { setReady } = useIntro();
  const { t } = useLanguage();
  const { lock } = useSmoothScroll();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);
  const [typed, setTyped] = useState(0);
  const timers = useRef<number[]>([]);
  const role = t.intro.role;
  const words = t.intro.bio.split(" ");
  const roleDone = ROLE_AT + (role.length * ROLE_CHAR_MS) / 1000;
  const bioAt = roleDone + BIO_GAP;
  const bioDone = bioAt + words.length * BIO_WORD_S + 0.8;

  const close = useCallback(() => {
    timers.current.forEach(clearTimeout);
    setShow(false);
    setReady(true);
    lock(false);
  }, [lock, setReady]);

  useEffect(() => {
    if (reduce) {
      const id = requestAnimationFrame(close);
      return () => cancelAnimationFrame(id);
    }
    lock(true);
    const list = timers.current;
    for (let i = 1; i <= role.length; i++) {
      list.push(window.setTimeout(() => setTyped(i), ROLE_AT * 1000 + i * ROLE_CHAR_MS));
    }
    list.push(window.setTimeout(close, (bioDone + HOLD_S) * 1000));
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      list.forEach(clearTimeout);
      window.removeEventListener("keydown", onKey);
    };
    // runs once on load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          data-intro
          role="dialog"
          aria-label={`Tasneem Esleem, ${role}`}
          onClick={close}
          className="fixed inset-0 z-[90] flex items-center justify-center bg-midnight px-6 text-vanilla"
          initial={false}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          style={{ clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 1.4, ease: [0.76, 0, 0.24, 1] }}
        >
          {/* a soft yellow glow that breathes behind the logo */}
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 size-[90vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgb(245_197_66/0.13),transparent_65%)]"
            animate={{ scale: [0.9, 1.05, 0.9], opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />

          <motion.div
            className="relative flex w-full max-w-xl flex-col items-center text-center"
            exit={{ y: -50, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {/* 1. the logo assembles */}
            <div dir="ltr">
              <LogoMark animated pace={PACE} className="h-16 w-auto sm:h-20" />
            </div>

            {/* 2. the name */}
            <span className="mt-8 overflow-hidden">
              <motion.span
                className="block whitespace-nowrap font-[family-name:var(--font-jakarta)] text-[clamp(1.5rem,3.4vw,2.25rem)] font-extrabold tracking-[-0.03em]"
                initial={{ y: "110%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 1.3, delay: NAME_AT, ease: [0.16, 1, 0.3, 1] }}
                dir="ltr"
              >
                Tasneem Esleem<span className="ms-1 inline-block size-[0.28em] bg-gold" />
              </motion.span>
            </span>

            {/* 3. the role types itself, slowly */}
            <p className="mt-4 flex h-9 items-center justify-center text-lg font-semibold text-gold sm:text-xl">
              <span className="sr-only">{role}</span>
              <span aria-hidden="true">{role.slice(0, typed)}</span>
              <motion.span
                aria-hidden="true"
                className="caret ms-1 inline-block h-[1.1em] w-[0.12em] rounded-full bg-gold"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: ROLE_AT - 0.4 }}
              />
            </p>

            {/* 4. the bio, word by word */}
            <p className="mt-5 max-w-[42ch] text-base leading-relaxed text-vanilla/80 sm:text-lg">
              {words.map((w, i) => (
                <Fragment key={`${w}-${i}`}>
                  <motion.span
                    className="inline-block"
                    initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
                    animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: bioAt + i * BIO_WORD_S }}
                  >
                    {w}
                  </motion.span>
                  {i < words.length - 1 ? " " : null}
                </Fragment>
              ))}
            </p>

            <motion.p
              className="mt-5 font-mono text-xs tracking-[0.2em] text-vanilla/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: bioDone - 0.4 }}
              dir="ltr"
            >
              {t.intro.stack}
            </motion.p>
          </motion.div>

          {/* skip */}
          <motion.button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 rounded-full border border-vanilla/15 px-4 py-2 text-xs text-vanilla/55 transition-colors hover:border-gold hover:text-gold"
          >
            {t.intro.skip}
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
