import type { Metadata } from "next";
import PageHero from "@/components/ui/PageHero";
import { getPublications } from "@/lib/content";
import { site } from "@/lib/site";
import type { Publication } from "@/lib/content/types";

export const metadata: Metadata = {
  title: "Media",
  description: "Print publications and online features covering Aarna Architects.",
  alternates: { canonical: "/recognitions/media" },
};

function Row({ p }: { p: Publication }) {
  const meta = [p.outlet !== p.title ? p.outlet : null, p.date, p.issue].filter(Boolean).join(" · ");
  const inner = (
    <>
      <span className="font-display text-2xl font-light md:text-3xl">{p.title}</span>
      <span className="label opacity-80">{meta}</span>
    </>
  );
  return (
    <li className="py-6">
      {p.url ? (
        // Online features open in a new tab (spec 8.6).
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="link-draw flex flex-col justify-between gap-2 md:flex-row md:items-baseline">
          {inner}
          <span className="sr-only-x"> (opens in a new tab)</span>
        </a>
      ) : (
        <div className="flex flex-col justify-between gap-2 md:flex-row md:items-baseline">{inner}</div>
      )}
      {p.confirm && site.showConfirm && <p className="label mt-2 opacity-80">[{p.confirm}]</p>}
    </li>
  );
}

export default async function Media() {
  const pubs = await getPublications();
  const print = pubs.filter((p) => p.type === "print");
  const online = pubs.filter((p) => p.type === "online");
  return (
    <>
      <PageHero eyebrow="Recognitions" title={<>In the <em className="italic">press</em></>} />
      <section className="surface-light">
        <div className="container-x section grid gap-16 lg:grid-cols-2">
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.75rem)]" data-reveal="lines">
              Print
            </h2>
            <ul className="mt-8 divide-y divide-forest-900/20 border-y border-forest-900/20" data-reveal="list">
              {print.map((p, i) => (
                <Row key={i} p={p} />
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-[clamp(1.75rem,3vw,2.75rem)]" data-reveal="lines">
              Online
            </h2>
            <ul className="mt-8 divide-y divide-forest-900/20 border-y border-forest-900/20" data-reveal="list">
              {online.map((p, i) => (
                <Row key={i} p={p} />
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
