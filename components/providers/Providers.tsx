"use client";

import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";
import { IntroProvider } from "./IntroProvider";
import { LanguageProvider } from "./LanguageProvider";
import { SmoothScroll } from "./SmoothScroll";

/** All client-side context, composed once at the root. */
export default function Providers({ children }: { children: ReactNode }) {
  return (
    // reducedMotion="user": Framer Motion drops transform/layout animations
    // (keeping opacity fades) when the OS asks for reduced motion.
    <MotionConfig reducedMotion="user">
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem={false}
        disableTransitionOnChange
        storageKey="te-mode"
      >
        <LanguageProvider>
          <IntroProvider>
            <SmoothScroll>{children}</SmoothScroll>
          </IntroProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
