"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";
import { useIntro } from "@/components/providers/IntroProvider";
import { useLanguage } from "@/components/providers/LanguageProvider";
import Stitches from "@/components/tatreez/Stitches";
import { smallStar } from "@/lib/tatreez";

/** How long the star takes to stitch before the curtain lifts (ms). */
const HOLD_MS = 1250;

/**
 * Page-load preloader: a small Tatreez star stitches itself, then the cloth
 * lifts away and the hero intro starts. It is server-rendered so nothing
 * flashes underneath (including the restored language), and hidden by a
 * <noscript> rule if JavaScript is off.
 */
export default function Preloader() {
  const { setReady } = useIntro();
  const { t } = useLanguage();
  const reduce = useReducedMotion();
  const [show, setShow] = useState(true);

  useEffect(() => {
    const id = window.setTimeout(
      () => {
        setShow(false);
        setReady(true);
      },
      reduce ? 350 : HOLD_MS,
    );
    return () => clearTimeout(id);
  }, [reduce, setReady]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          data-preloader
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-[90] grid place-items-center bg-bg"
          initial={false}
          exit={reduce ? { opacity: 0 } : { y: "-100%" }}
          transition={{ duration: reduce ? 0.3 : 0.85, ease: [0.76, 0, 0.24, 1] }}
        >
          <span className="sr-only">{t.preloader}</span>
          <motion.div
            className="flex flex-col items-center gap-5"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <Stitches
              cols={9}
              rows={9}
              draw="mount"
              weight={0.2}
              className="size-16"
              layers={[{ cells: smallStar, color: "var(--thread-red)", duration: 0.95 }]}
            />
            {/* a running stitch that fills while the star is made */}
            <span className="relative block h-px w-24 overflow-hidden bg-line">
              <motion.span
                className="absolute inset-0 origin-left bg-amber rtl:origin-right"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: HOLD_MS / 1000, ease: "easeInOut" }}
              />
            </span>
          </motion.div>
          {/* the cloth's hem: a red edge visible as the curtain lifts */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 bg-red" />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
