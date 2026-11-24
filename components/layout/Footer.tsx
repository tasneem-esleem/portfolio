"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { HemBand } from "@/components/tatreez/Patterns";
import Stitches from "@/components/tatreez/Stitches";
import { smallStar } from "@/lib/tatreez";

export default function Footer() {
  const { t } = useLanguage();
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className="relative mt-8">
      <HemBand cell={3} className="opacity-90" />
      <div className="bg-sunken/60">
        <div className="container-x flex flex-col gap-8 py-12 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <Stitches
              cols={9}
              rows={9}
              weight={0.22}
              className="mt-1 size-8 shrink-0"
              layers={[{ cells: smallStar, color: "var(--thread-red)" }]}
            />
            <div>
              <p className="font-display text-lg font-medium">{t.footer.line}</p>
              <p className="mt-1 text-sm text-muted">
                {t.footer.credit} © {new Date().getFullYear()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm">
            {t.contact.socials.map((s) => (
              <a
                key={s.label}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-red"
              >
                {s.label}
              </a>
            ))}
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("top");
              }}
              className="group inline-flex items-center gap-2 font-medium text-ink"
            >
              {t.footer.backToTop}
              <svg
                viewBox="0 0 16 16"
                className="size-4 transition-transform duration-500 ease-[var(--ease-out-soft)] group-hover:-translate-y-1"
                aria-hidden="true"
                fill="none"
              >
                <path d="M8 13V3M3.5 7.5L8 3l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
