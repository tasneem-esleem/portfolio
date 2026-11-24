"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CURTAIN_IN_MS, useLanguage } from "@/components/providers/LanguageProvider";
import Stitches from "@/components/tatreez/Stitches";
import { smallStar } from "@/lib/tatreez";

/**
 * Covers the page for a moment while the language (and text direction)
 * changes, so the layout mirrors out of sight instead of jumping.
 */
export default function LanguageCurtain() {
  const { switching } = useLanguage();

  return (
    <AnimatePresence>
      {switching && (
        <motion.div
          aria-hidden="true"
          className="fixed inset-0 z-[80] grid place-items-center bg-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: CURTAIN_IN_MS / 1000, ease: "easeOut" } }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: "easeInOut" } }}
        >
          <motion.div
            initial={{ rotate: -45, scale: 0.8 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <Stitches
              cols={9}
              rows={9}
              weight={0.2}
              className="size-12"
              layers={[{ cells: smallStar, color: "var(--thread-red)" }]}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
