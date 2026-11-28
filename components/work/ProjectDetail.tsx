"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useLanguage } from "@/components/providers/LanguageProvider";
import Magnetic from "@/components/ui/Magnetic";
import RollText from "@/components/ui/RollText";
import SplitReveal from "@/components/ui/SplitReveal";

const ease = [0.16, 1, 0.3, 1] as const;
const hasLink = (href: string) => Boolean(href) && href !== "#";

function Arrow({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} rtl:-scale-x-100`} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M7 17L17 7M8 7h9v9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** /work/<id>: one project, told as: what it is, my role, what I did, the result. */
export default function ProjectDetail({ id }: { id: string }) {
  const { t, locale } = useLanguage();
  const i = Math.max(0, t.projects.findIndex((x) => x.id === id));
  const p = t.projects[i];
  const next = t.projects[(i + 1) % t.projects.length];
  const L = t.work.labels;

  const imgRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: imgRef, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  const meta = [
    { label: L.role, value: p.role },
    { label: L.type, value: p.kind },
    { label: L.tools, value: p.tech.join(locale === "ar" ? "، " : ", ") },
    { label: L.outcome, value: p.outcome },
  ];

  return (
    <article className="surface-light pb-[clamp(4.5rem,10vw,8rem)] pt-[calc(var(--nav-h)+clamp(2rem,5vw,4rem))]">
      <div className="container-x">
        <Link href="/work" className="group mb-10 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-ink">
          <svg viewBox="0 0 24 24" className="size-4 transition-transform group-hover:-translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M19 12H5m6-6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {t.work.back}
        </Link>

        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease }}
              className="mb-4 inline-flex rounded-full bg-teal px-3.5 py-1 text-sm font-medium text-on-teal"
            >
              {p.kind}
            </motion.p>
            <SplitReveal as="h1" text={p.title} play className="text-[clamp(2.4rem,5vw,4rem)]" />
            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.2 }}
              className="mt-6 max-w-[52ch] text-muted md:text-lg"
            >
              {p.description}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease, delay: 0.3 }}
              className="mt-8 flex flex-wrap gap-3"
            >
              {hasLink(p.href) ? (
                <Magnetic>
                  <a
                    href={p.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex h-12 items-center gap-2 rounded-full bg-coral px-6 font-medium text-on-coral"
                  >
                    <RollText>{L.live}</RollText>
                    <Arrow />
                  </a>
                </Magnetic>
              ) : (
                <span className="inline-flex h-12 items-center rounded-full border border-dashed border-line px-6 text-sm text-muted">
                  {L.noLink}
                </span>
              )}
              {p.repo && (
                <a
                  href={p.repo}
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex h-12 items-center gap-2 rounded-full border border-line px-6 font-medium hover:border-ink"
                >
                  <RollText>{L.code}</RollText>
                </a>
              )}
            </motion.div>
          </div>

          <motion.dl
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.25 }}
            className="self-end rounded-3xl border border-line bg-surface p-6 lg:col-span-5"
          >
            {meta.map((m) => (
              <div key={m.label} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-line py-3.5 first:pt-0 last:border-0 last:pb-0">
                <dt className="text-sm text-muted">{m.label}</dt>
                <dd className="text-[0.95rem]">{m.value}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        <motion.div
          ref={imgRef}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.1, ease, delay: 0.35 }}
          className="relative mt-12 aspect-[16/10] overflow-hidden rounded-[2rem] bg-teal md:mt-16"
        >
          <motion.div style={{ y: imgY }} className="absolute -inset-y-[7%] inset-x-0">
            <Image src={p.image} alt={p.imageAlt} fill priority sizes="(min-width: 1280px) 1200px, 100vw" className="object-cover object-top" />
          </motion.div>
        </motion.div>

        <div className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12">
          <section className="lg:col-span-5" aria-labelledby="contrib-title">
            <h2 id="contrib-title" className="text-2xl">{L.contribution}</h2>
            <p className="mt-4 text-muted md:text-lg">{p.contribution}</p>
          </section>
          {p.highlights && (
            <section className="lg:col-span-6 lg:col-start-7" aria-labelledby="hl-title">
              <h2 id="hl-title" className="text-2xl">{L.highlights}</h2>
              <ul className="mt-4 divide-y divide-line border-y border-line">
                {p.highlights.map((h) => (
                  <li key={h} className="flex gap-4 py-4">
                    <span aria-hidden="true" className="mt-[0.6em] size-2 shrink-0 rounded-full bg-coral" />
                    {h}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* next project */}
        <Link
          href={`/work/${next.id}`}
         
          className="group mt-20 grid items-center gap-6 overflow-hidden rounded-[2rem] bg-teal p-6 text-on-teal sm:grid-cols-[1fr_auto] md:mt-28 md:p-10"
        >
          <div>
            <p className="text-sm opacity-70">{L.next}</p>
            <p className="mt-2 text-[clamp(1.8rem,3.4vw,2.8rem)] font-semibold leading-tight">{next.title}</p>
            <p className="mt-1 opacity-70">{next.kind}</p>
          </div>
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl sm:w-72">
            <Image src={next.image} alt="" fill sizes="288px" className="object-cover object-top transition-transform duration-[1.1s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105" />
          </div>
        </Link>
      </div>
    </article>
  );
}
