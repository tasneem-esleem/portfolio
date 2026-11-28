"use client";

import { motion, useMotionValue, useSpring } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";

/**
 * Replaces the browser's scrollbar with a slim one in the site's colours:
 * - a yellow thumb on a faint track, pinned to the edge of the window;
 * - it is always visible (a soft track with the gold thumb);
 * - it widens on hover and can be dragged; clicking the track jumps there.
 * Scrolling itself stays native (wheel, keys, touch), so nothing changes for
 * keyboard or screen-reader users; the bar is decorative (aria-hidden).
 */
export default function ScrollBar() {
  const { scrollTo } = useSmoothScroll();
  const trackRef = useRef<HTMLDivElement>(null);
  const [thumbH, setThumbH] = useState(60);
  const [hover, setHover] = useState(false);
  const [dragging, setDragging] = useState(false);
  const y = useMotionValue(0);
  const sy = useSpring(y, { stiffness: 600, damping: 50, mass: 0.3 });
  const drag = useRef<{ startY: number; startScroll: number } | null>(null);

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const doc = document.documentElement;
    const viewH = window.innerHeight;
    const total = doc.scrollHeight;
    const trackH = track.clientHeight;
    const h = Math.max(48, (viewH / total) * trackH);
    setThumbH(h);
    const max = Math.max(1, total - viewH);
    y.set((window.scrollY / max) * (trackH - h));
  }, [y]);

  useEffect(() => {
    const onScroll = () => measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const ro = new ResizeObserver(measure);
    ro.observe(document.body);
    measure();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      ro.disconnect();
    };
  }, [measure]);

  const ratio = () => {
    const track = trackRef.current;
    const doc = document.documentElement;
    if (!track) return 1;
    return (doc.scrollHeight - window.innerHeight) / Math.max(1, track.clientHeight - thumbH);
  };

  const onThumbDown = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    drag.current = { startY: e.clientY, startScroll: window.scrollY };
    setDragging(true);
  };
  const onThumbMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const target = drag.current.startScroll + (e.clientY - drag.current.startY) * ratio();
    scrollTo(Math.max(0, target), { immediate: true });
  };
  const onThumbUp = () => {
    drag.current = null;
    setDragging(false);
  };
  const onTrackDown = (e: React.PointerEvent) => {
    const r = trackRef.current?.getBoundingClientRect();
    if (!r) return;
    const target = (e.clientY - r.top - thumbH / 2) * ratio();
    scrollTo(Math.max(0, target));
  };


  return (
    <div
      aria-hidden="true"
      className="fixed inset-y-0 right-0 z-[85] hidden w-4 md:block"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <div
        ref={trackRef}
        onPointerDown={onTrackDown}
        className={`absolute inset-y-2 right-1 rounded-full transition-[width,background-color] duration-300 ${
          hover || dragging ? "w-2 bg-[rgb(128_128_128/0.28)]" : "w-1.5 bg-[rgb(128_128_128/0.18)]"
        }`}
      >
        <motion.div
          onPointerDown={onThumbDown}
          onPointerMove={onThumbMove}
          onPointerUp={onThumbUp}
          onPointerCancel={onThumbUp}
          className="absolute inset-x-0 top-0 rounded-full bg-gold shadow-[0_0_12px_rgb(245_197_66/0.5)]"
          style={{ y: dragging ? y : sy, height: thumbH }}
        />
      </div>
    </div>
  );
}
