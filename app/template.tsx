"use client";

import { motion } from "framer-motion";
import { useEffect, type ReactNode } from "react";

/** True only for the very first page of a visit (no curtain on first load). */
let firstLoad = true;

/**
 * Runs on every navigation: a teal curtain lifts off the new page while its
 * content rises into place. Back/forward and real URLs keep working because
 * these are ordinary Next.js routes.
 */
export default function Template({ children }: { children: ReactNode }) {
  const withCurtain = !firstLoad;
  useEffect(() => {
    firstLoad = false;
  }, []);

  return (
    <>
      <motion.div
        initial={withCurtain ? { opacity: 0, y: 24 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: withCurtain ? 0.25 : 0 }}
      >
        {children}
      </motion.div>
      {withCurtain && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[70] origin-top bg-teal"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.75, ease: [0.76, 0, 0.24, 1] }}
        />
      )}
    </>
  );
}
