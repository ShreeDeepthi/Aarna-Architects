"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import PageTitle from "@/components/ui/PageTitle";
import ProjectCard from "@/components/ui/ProjectCard";
import type { Category, Project } from "@/lib/content/types";

type Filter = "all" | Category;
type Card = Pick<Project, "slug" | "title" | "location" | "year" | "status" | "category" | "hero">;
type Meta = { title: string; quote?: string; quoteBy?: string; intro: string[] };

const TABS: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "residential", label: "Residential" },
  { id: "commercial", label: "Commercial" },
  { id: "green", label: "Green" },
  { id: "ongoing", label: "Ongoing" },
];

/**
 * Projects page in the reference's pattern: watermark "WORKS", a centred title with a tan accent word, the
 * client's quote, intro text, then a grid of black-and-white thumbnails. Filter tabs cross-fade the grid
 * (0.5s) in place.
 */
export default function ProjectsBrowser({ projects, initial, meta, order }: { projects: Card[]; initial: Filter; meta: Record<Category, Meta>; order: Partial<Record<Filter, string[]>> }) {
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
    }, 250);
  };

  const m = filter === "all" ? undefined : meta[filter];
  const list = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  // Sections by year of completion, newest first. Projects that have no picture yet come last: in "All" they
  // sit together in one final block under a plain divider line (newest year first); inside a category tab they
  // stay in their year but after the ones with pictures. Projects without a year come last of all.
  const hasPic = (p: Card) => Boolean(p.hero.poster || p.hero.mp4);
  const yearOf = (p: Card) => p.year ?? "";
  const byYearDesc = (a: string, b: string) => (a === "" ? 1 : b === "" ? -1 : Number(b) - Number(a));
  const group = (items: Card[]) => {
    const ys = [...new Set(items.map(yearOf))].sort(byYearDesc);
    return ys.map((year) => {
      const inYear = items.filter((p) => yearOf(p) === year);
      return { year, items: [...inYear.filter(hasPic), ...inYear.filter((p) => !hasPic(p))] };
    });
  };
  const yearGroups =
    filter === "all"
      ? [
          ...group(list.filter(hasPic)).filter((g) => g.year !== ""),
          ...(() => {
            const rest = [...list.filter((p) => !hasPic(p)), ...list.filter((p) => hasPic(p) && yearOf(p) === "")].sort((a, b) => byYearDesc(yearOf(a), yearOf(b)));
            return rest.length ? [{ year: "", items: rest }] : [];
          })(),
        ]
      : group(list);

  // Chosen order (client lists, D-111): the listed projects first, exactly in the listed order and without year
  // headings; any project not on the list follows under a divider line. Other tabs keep the year sections.
  const chosen = order[filter];
  const groups: { year: string; curated?: boolean; items: Card[] }[] = (() => {
    if (!chosen) return yearGroups;
    const rank = new Map(chosen.map((slug, i) => [slug, i]));
    const listed = list.filter((p) => rank.has(p.slug)).sort((a, b) => rank.get(a.slug)! - rank.get(b.slug)!);
    const rest = list.filter((p) => !rank.has(p.slug)).sort((a, b) => byYearDesc(yearOf(a), yearOf(b)));
    return [...(listed.length ? [{ year: "", curated: true, items: listed }] : []), ...(rest.length ? [{ year: "", items: rest }] : [])];
  })();

  return (
    <>
      <div className="transition-opacity duration-[250ms]" style={{ opacity: fading ? 0 : 1 }}>
        <PageTitle
          ghost="WORKS"
          title={m ? m.title : "Our"}
          accent={m ? "Projects" : "Work"}
          quote={m?.quote ? `“${m.quote}”${m.quoteBy ? ` – ${m.quoteBy}` : ""}` : undefined}
        />
        <div className="wrap mt-12 max-w-[1100px] space-y-5 text-justify">
          {m?.intro[0] && <p className="font-heading text-[22px] leading-[1.45] text-ink">{m.intro[0]}</p>}
          {m?.intro.slice(1).map((para, i) => <p key={i}>{para}</p>)}
          {!m && <p className="text-center">Residential and commercial spaces we have designed, and the ones still taking shape.</p>}
        </div>
      </div>

      <div role="group" aria-label="Filter projects" className="wrap mt-10 flex flex-wrap justify-center gap-x-8">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={filter === tab.id}
            onClick={() => choose(tab.id)}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center px-2 border-b-2 font-heading text-[14px] font-medium uppercase tracking-[0.32px] transition-colors duration-300 ${filter === tab.id ? "border-gold-400 text-gold-700" : "border-transparent text-ink hover:text-gold-700"}`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <section className="wrap pb-[100px] pt-10">
        {groups.map((g, gi) => (
          <div key={`${g.year}-${g.curated ? "c" : "n"}`} className={gi > 0 ? (filter === "all" && !g.year ? "mt-6" : "mt-14") : ""}>
            {g.curated ? null : g.year ? (
              <h2 className="mb-6 border-b border-gold-400 pb-2 font-heading text-[26px] font-medium text-ink" data-reveal>
                {g.year}
              </h2>
            ) : filter === "all" ? null : (
              <hr aria-hidden="true" className="mb-6 border-0 border-b border-gold-400" data-reveal />
            )}
            <ul className="grid gap-6 transition-opacity duration-[250ms] sm:grid-cols-2 lg:grid-cols-3" style={{ opacity: fading ? 0 : 1 }} data-reveal="list">
              {g.items.map((p, i) => (
                <li key={p.slug} style={{ "--i": i % 3 } as CSSProperties}>
                  <ProjectCard project={p} priority={gi === 0 && i < 3} />
                </li>
              ))}
            </ul>
          </div>
        ))}
        {list.length === 0 && <p className="text-center">No projects in this category yet.</p>}
      </section>
    </>
  );
}
