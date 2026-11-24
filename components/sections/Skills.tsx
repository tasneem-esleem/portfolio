"use client";

import { useLanguage } from "@/components/providers/LanguageProvider";
import Stitches from "@/components/tatreez/Stitches";
import { Reveal, RevealItem } from "@/components/ui/Reveal";
import SectionHeading from "@/components/ui/SectionHeading";
import type { SkillGroup } from "@/data/types";
import { bloomOrder, fromRows, smallStar } from "@/lib/tatreez";

/** Each skill group gets its own small motif, like squares on a sampler. */
const MOTIFS: Record<SkillGroup["id"], { cells: ReturnType<typeof fromRows>; size: number; color: string }> = {
  frontend: {
    size: 7,
    color: "var(--thread-red)",
    cells: bloomOrder(
      fromRows(["...x...", "..x.x..", ".x.x.x.", "x.x.x.x", ".x.x.x.", "..x.x..", "...x..."]),
      3,
      3,
    ),
  },
  backend: {
    size: 7,
    color: "var(--ink-muted)",
    cells: bloomOrder(
      fromRows(["xxxxxxx", "x.....x", "x.xxx.x", "x.x.x.x", "x.xxx.x", "x.....x", "xxxxxxx"]),
      3,
      3,
    ),
  },
  design: { size: 9, color: "var(--thread-amber)", cells: smallStar },
  ai: {
    size: 7,
    color: "var(--thread-red)",
    cells: bloomOrder(
      fromRows(["...x...", "...x...", "..x.x..", "xx...xx", "..x.x..", "...x...", "...x..."]),
      3,
      3,
    ),
  },
};

export default function Skills() {
  const { t } = useLanguage();
  const groups = t.skills.groups;

  return (
    <section id="skills" aria-labelledby="skills-title" className="py-20 md:py-28">
      <div className="container-x">
        <SectionHeading id="skills-title" title={t.skills.title} intro={t.skills.intro} />

        {/* one framed sampler, divided by running-stitch seams into four groups */}
        <Reveal
          stagger
          className="grid overflow-hidden rounded-2xl border border-line bg-raised/60 shadow-[var(--shadow)] md:grid-cols-2"
        >
          {groups.map((group, i) => {
            const motif = MOTIFS[group.id];
            const seams = [
              "border-dashed border-line",
              i < groups.length - 1 ? "border-b" : "",
              i >= groups.length - 2 ? "md:border-b-0" : "",
              i % 2 === 0 ? "md:border-e" : "",
            ].join(" ");

            return (
              <RevealItem key={group.id} className={`group relative p-8 sm:p-10 ${seams}`}>
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h3 className="text-2xl">{group.title}</h3>
                    <p className="mt-2 text-sm text-muted">{group.blurb}</p>
                  </div>
                  <Stitches
                    cols={motif.size}
                    rows={motif.size}
                    draw="inView"
                    weight={0.2}
                    className="size-9 shrink-0 transition-transform duration-700 ease-[var(--ease-thread)] group-hover:rotate-45"
                    layers={[{ cells: motif.cells, color: motif.color, duration: 1.1, delay: 0.2 + i * 0.12 }]}
                  />
                </div>

                <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-baseline gap-3">
                      <svg viewBox="0 0 10 10" className="size-2 shrink-0 translate-y-[-1px] text-red" aria-hidden="true">
                        <path d="M2 2L8 8M8 2L2 8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                      </svg>
                      <span className="text-[0.98rem]">{item}</span>
                    </li>
                  ))}
                </ul>
              </RevealItem>
            );
          })}
        </Reveal>
      </div>
    </section>
  );
}
