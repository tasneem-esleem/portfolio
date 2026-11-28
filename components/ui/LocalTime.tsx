"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";

/** Live clock for Gaza (HH:MM), updated every 15 s. Renders "--:--" until mounted. */
export default function LocalTime({ className }: { className?: string }) {
  const { locale } = useLanguage();
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const fmt = new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : "en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Gaza",
    });
    const tick = () => setNow(fmt.format(new Date()));
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 15000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, [locale]);

  return (
    <time className={`tabular-nums ${className ?? ""}`} dir="ltr">
      {now ?? "--:--"}
    </time>
  );
}
