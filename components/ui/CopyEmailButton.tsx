"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

type Status = "idle" | "copied" | "failed";

/** Copies the email address and confirms it in place (and to screen readers). */
export default function CopyEmailButton({ className = "" }: { className?: string }) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<Status>("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const email = t.contact.email;
    let ok = false;
    try {
      await navigator.clipboard.writeText(email);
      ok = true;
    } catch {
      // fallback for browsers without the async clipboard API
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      ta.remove();
    }
    setStatus(ok ? "copied" : "failed");
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus("idle"), 2400);
  };

  const label = status === "copied" ? t.contact.copied : t.contact.copy;

  return (
    <>
      <button
        type="button"
        onClick={copy}
        className={`relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full bg-red px-8 text-lg font-medium text-bg shadow-[var(--shadow)] transition-colors hover:bg-red-strong ${className}`}
      >
        <span className="relative grid size-5 place-items-center" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            {status === "copied" ? (
              <motion.svg
                key="check"
                viewBox="0 0 20 20"
                className="size-5"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
              >
                <motion.path
                  d="M4 10.5l4 4 8-9"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                />
              </motion.svg>
            ) : (
              <motion.svg
                key="copy"
                viewBox="0 0 20 20"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
              >
                <rect x="6.5" y="6.5" width="10" height="10" rx="2" />
                <path d="M13.5 6.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v7A1.5 1.5 0 0 0 5 13.5h1.5" />
              </motion.svg>
            )}
          </AnimatePresence>
        </span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {label}
          </motion.span>
        </AnimatePresence>
      </button>
      {/* announced politely to assistive tech */}
      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied" ? t.contact.copied : status === "failed" ? t.contact.copyFailed : ""}
      </span>
      {status === "failed" && (
        <p className="basis-full text-sm text-red" aria-hidden="true">
          {t.contact.copyFailed}
        </p>
      )}
    </>
  );
}
