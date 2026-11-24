"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import Stitches from "@/components/tatreez/Stitches";
import { Reveal, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import { cornerMotif } from "@/lib/tatreez";

/** Corner stitch, mirrored per corner with CSS transforms. */
function Corner({ className }: { className: string }) {
  return (
    <Stitches
      cols={7}
      rows={7}
      weight={0.2}
      className={`absolute size-7 ${className}`}
      layers={[{ cells: cornerMotif, color: "var(--thread-red)", opacity: 0.85 }]}
    />
  );
}

export default function About() {
  const { t } = useLanguage();

  return (
    <section id="about" aria-labelledby="about-title" className="py-20 md:py-28">
      <div className="container-x">
        <SectionHeading id="about-title" title={t.about.title} />

        <div className="grid gap-14 md:grid-cols-12 md:gap-10">
          <Reveal stagger className="space-y-6 text-[1.075rem] md:col-span-7 lg:text-lg">
            {t.about.paragraphs.map((p, i) => (
              <RevealItem as="p" key={i} className={`max-w-[62ch] ${i === 0 ? "text-ink" : "text-muted"}`}>
                {p}
              </RevealItem>
            ))}
          </Reveal>

          {/* a small "sampler" of facts, framed like a finished piece of embroidery */}
          <Reveal className="md:col-span-5 md:ps-6" delay={0.15}>
            <div className="relative rounded-sm border border-line bg-raised/70 p-8 shadow-[var(--shadow)] sm:p-10">
              <Corner className="start-3 top-3 rtl:-scale-x-100" />
              <Corner className="end-3 top-3 -scale-x-100 rtl:scale-x-100" />
              <Corner className="bottom-3 start-3 -scale-y-100 rtl:scale-x-[-1]" />
              <Corner className="bottom-3 end-3 -scale-100 rtl:scale-x-100" />
              <dl className="relative divide-y divide-dashed divide-line">
                {t.about.facts.map((f) => (
                  <div key={f.label} className="flex flex-col gap-0.5 py-4 first:pt-0 last:pb-0">
                    <dt className="text-sm text-muted">{f.label}</dt>
                    <dd className="font-display text-xl font-medium">{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
