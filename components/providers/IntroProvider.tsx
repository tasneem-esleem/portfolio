"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

/**
 * Shares whether the page-load preloader has finished, so the hero intro
 * plays when the page is actually visible instead of behind the curtain.
 */
const IntroContext = createContext<{ ready: boolean; setReady: (v: boolean) => void }>({
  ready: true,
  setReady: () => {},
});

export function IntroProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  return <IntroContext.Provider value={{ ready, setReady }}>{children}</IntroContext.Provider>;
}

export const useIntro = () => useContext(IntroContext);
