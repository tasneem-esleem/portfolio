"use client";

import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { useFinePointer } from "@/lib/hooks";

const INTERACTIVE = "a, button, [role='button'], input, textarea, select, label, [data-cursor]";

/**
 * Desktop-only cursor: a red cross-stitch that tracks the pointer exactly,
 * and an amber diamond "hoop" that follows on a spring and opens into a
 * square over anything clickable. Loaded lazily (see SiteChrome).
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const enabled = fine && !reduce;

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const ringX = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 });
  const ringY = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    const root = document.documentElement;
    root.classList.add("has-custom-cursor");

    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setVisible(true);
      const target = e.target as Element | null;
      setHovering(Boolean(target?.closest?.(INTERACTIVE)));
    };
    const leave = () => setVisible(false);
    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    window.addEventListener("pointerdown", down);
    window.addEventListener("pointerup", up);
    return () => {
      root.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[100]">
      {/* hoop */}
      <motion.div
        className="absolute left-0 top-0 -ml-5 -mt-5 size-10 border-[1.5px] border-amber"
        style={{ x: ringX, y: ringY }}
        animate={{
          rotate: hovering ? 0 : 45,
          scale: pressed ? 0.75 : hovering ? 1.45 : 1,
          opacity: visible ? (hovering ? 0.9 : 0.55) : 0,
          borderRadius: hovering ? "6px" : "2px",
        }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      />
      {/* needle point: a single cross-stitch */}
      <motion.svg
        viewBox="0 0 10 10"
        className="absolute left-0 top-0 -ml-[7px] -mt-[7px] size-[14px] text-red"
        style={{ x, y }}
        animate={{ opacity: visible ? 1 : 0, scale: hovering ? 0.7 : 1 }}
        transition={{ duration: 0.2 }}
      >
        <path
          d="M2 2L8 8M8 2L2 8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          fill="none"
        />
      </motion.svg>
    </div>
  );
}
