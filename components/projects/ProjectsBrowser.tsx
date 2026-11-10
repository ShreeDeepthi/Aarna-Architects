"use client";

import { useEffect, useRef, useState } from "react";
import ProjectCard from "@/components/ui/ProjectCard";
import Sprig from "@/components/ui/Sprig";
import type { Category, Project } from "@/lib/content/types";

type Filter = "all" | Category;
type Card = Pick<Project, "slug" | "title" | "location" | "year" | "status" | "category" | "hero">;
type Meta = { title: string; quote?: string; quoteBy?: string; intro: string[] };

const TABS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "residential", label: "Residential" },
  { id: "commercial", label: "Commercial" },
  { id: "ongoing", label: "Ongoing" },
];

const pattern = ["wide", "tall", "tall", "wide"] as const;

/**
 * Projects index (spec 8.3). Filter tabs cross-fade the grid over 700ms (350 out, 350 in).
 * Asymmetric grid alternating wide (2:1) and tall (4:5) tiles.
 */
export default function ProjectsBrowser({
  projects,
  initial,
  meta,
}: {
  projects: Card[];
  initial: Filter;
  meta: Record<Category, Meta>;
}) {
  const [filter, setFilter] = useState<Filter>(initial);
  const [fading, setFading] = useState(false);
  const t = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(t.current), []);

  const choose = (f: Filter) => {
    if (f === filter) return;
    setFading(true);
    window.clearTimeout(t.current);
    t.current = window.setTimeout(() => {
      setFilter(f);
      setFading(false);
    }, 350);
  };

  const m = filter === "all" ? undefined : meta[filter];
  const list = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <>
      <section className="surface-dark grain relative overflow-hidden pb-14 pt-[calc(var(--header-h)+64px)] md:pb-20 md:pt-[calc(var(--header-h)+112px)]">
        <Sprig kind="olive" seed={21} className="absolute -right-4 top-28 hidden h-[400px] w-[200px] opacity-60 md:block" />
        <div className="container-x relative">
          <p className="label text-brass-400" data-reveal="fade">
            Projects
          </p>
          <div
            className="transition-opacity duration-[350ms]"
            style={{ opacity: fading ? 0 : 1 }}
          >
            <h1 className="mt-6 text-[clamp(2.75rem,7vw,6.5rem)]" data-reveal="fade">
              {m ? m.title : "Our work"}
            </h1>
            <div className="mt-8 max-w-[62ch] space-y-4 text-sage-300">
              {m?.quote && (
                <p className="font-display text-2xl font-light italic text-bone-50">
                  &ldquo;{m.quote}&rdquo;
                  {m.quoteBy && <span className="label ml-3 not-italic text-sage-300">{m.quoteBy}</span>}
                </p>
              )}
              {m?.intro.map((para, i) => <p key={i}>{para}</p>)}
              {!m && <p>Residential and commercial spaces we have designed, and the ones still taking shape.</p>}
            </div>
          </div>
          <div role="group" aria-label="Filter projects" className="mt-12 flex flex-wrap gap-x-8 gap-y-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                aria-pressed={filter === tab.id}
                onClick={() => choose(tab.id)}
                className={`label link-draw inline-flex min-h-11 items-center ${filter === tab.id ? "text-brass-400" : "text-bone-50"}`}
                aria-current={filter === tab.id ? "true" : undefined}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="surface-light">
        <div className="container-x section">
          <ul
            className="grid items-start gap-x-8 gap-y-16 transition-opacity duration-[350ms] md:grid-cols-12"
            style={{ opacity: fading ? 0 : 1 }}
          >
            {list.map((p, i) => {
              const v = pattern[i % 4]!;
              return (
                <li key={p.slug} className={v === "wide" ? "md:col-span-8" : "md:col-span-4"}>
                  <ProjectCard project={p} variant={v} priority={i < 2} />
                </li>
              );
            })}
          </ul>
          {list.length === 0 && <p>No projects in this category yet.</p>}
        </div>
      </section>
    </>
  );
}
