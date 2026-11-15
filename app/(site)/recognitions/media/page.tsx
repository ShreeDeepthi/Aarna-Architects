import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageTitle from "@/components/ui/PageTitle";
import { getPublications } from "@/lib/content";
import { site } from "@/lib/site";
import type { Publication } from "@/lib/content/types";

export const metadata: Metadata = {
  title: "Media",
  description: "Print publications and online features covering Aarna Architects.",
  alternates: { canonical: "/recognitions/media" },
};

function Row({ p, i }: { p: Publication; i: number }) {
  const meta = [p.project, p.outlet !== p.title ? p.outlet : null, p.date, p.issue].filter(Boolean).join(" · ");
  const inner = (
    <>
      <span className="font-heading text-[20px] font-medium text-ink">{p.title}</span>
      <span className="text-[14px]">{meta}</span>
    </>
  );
  return (
    <li className="py-5" style={{ "--i": i } as CSSProperties}>
      {p.url ? (
        // Online features open in a new tab (spec 8.6).
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="flex flex-col justify-between gap-1 transition-colors hover:text-gold-700 md:flex-row md:items-baseline">
          {inner}
          <span className="sr-only-x"> (opens in a new tab)</span>
        </a>
      ) : (
        <div className="flex flex-col justify-between gap-1 md:flex-row md:items-baseline">{inner}</div>
      )}
      {p.confirm && site.showConfirm && <p className="mt-1 text-[13px]">[{p.confirm}]</p>}
    </li>
  );
}

export default async function MediaPage() {
  const pubs = await getPublications();
  const print = pubs.filter((p) => p.type === "print");
  const online = pubs.filter((p) => p.type === "online");
  return (
    <>
      <PageTitle ghost="MEDIA" title="In the" accent="Press" />
      <section className="wrap grid gap-16 pb-[100px] pt-14 lg:grid-cols-2">
        {[
          ["Print", print],
          ["Online", online],
        ].map(([label, list]) => (
          <div key={label as string}>
            <h2 className="title" data-reveal>
              {label as string}
            </h2>
            <ul className="mt-6 divide-y divide-line border-y border-line" data-reveal="list">
              {(list as Publication[]).map((p, i) => (
                <Row key={i} p={p} i={i} />
              ))}
            </ul>
          </div>
        ))}
      </section>
    </>
  );
}
