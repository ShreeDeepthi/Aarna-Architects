import type { CSSProperties } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import Media from "@/components/ui/Media";
import PageTitle from "@/components/ui/PageTitle";
import { categoryLabel } from "@/lib/content/projects";
import type { Project } from "@/lib/content/types";

// Mosaic pattern from the reference: row one is wide + two squares, row two is two squares + wide.
const spans = ["md:col-span-2", "", "", "", "", "md:col-span-2"];

export default function Glimpses({ items }: { items: Project[] }) {
  return (
    <section className="relative overflow-hidden pb-[100px]">
      <PageTitle level={2} ghost="GLIMPSES" title="Glimp" accent="ses" joined />
      <ul className="mt-12 grid grid-cols-2 md:grid-cols-4" data-reveal="list">
        {items.slice(0, 6).map((p, i) => (
          <li key={p.slug} className={`${spans[i] ?? ""} ${spans[i] ? "col-span-2" : ""}`} style={{ "--i": i } as CSSProperties}>
            <TransitionLink href={`/projects/${p.slug}`} className={`hover-tile ${spans[i] ? "aspect-[2/1]" : "aspect-square"}`}>
              <div className="zoom absolute inset-0">
                <Media media={p.hero} className="h-full w-full" sizes={spans[i] ? "50vw" : "25vw"} />
              </div>
              <div className="ov on-dark">
                <h3 className="font-heading text-[clamp(1.1rem,2vw,1.5rem)] font-medium text-white">{p.title}</h3>
                <p className="mt-1 font-heading text-[12px] uppercase tracking-[0.1em] text-gold-200">{categoryLabel(p.category)}</p>
              </div>
            </TransitionLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
