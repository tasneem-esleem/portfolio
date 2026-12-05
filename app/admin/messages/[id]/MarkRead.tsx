"use client";

import { useEffect, useRef } from "react";
import { markMessageRead } from "../../actions";

/**
 * Marks the open message as read with a POST once the page is actually shown,
 * instead of during rendering (a GET must never change data).
 */
export function MarkRead({ id }: { id: string }) {
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    void markMessageRead(id);
  }, [id]);
  return null;
}
