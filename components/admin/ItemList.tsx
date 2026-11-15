import type { AdminListItem } from "@/lib/content/admin-merge";
import ItemActions from "./ItemActions";

const badge = { original: "Original", edited: "Edited", added: "Added by you" } as const;

export default function ItemList({ kind, base, items }: { kind: "project" | "testimonial"; base: string; items: AdminListItem[] }) {
  return (
    <ul className="divide-y divide-line border border-line bg-white">
      {items.map((i) => (
        <li key={i.key} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-3">
          <div className="min-w-0">
            <p className={`font-heading text-[16px] font-medium ${i.hidden ? "text-slate line-through" : "text-ink"}`}>{i.title}</p>
            <p className="text-[13px] capitalize">
              {i.subtitle}
              <span className="ml-2 border border-line px-1.5 py-0.5 text-[11px] uppercase not-italic tracking-wide">{badge[i.source]}</span>
              {i.hidden && <span className="ml-2 border border-ink px-1.5 py-0.5 text-[11px] uppercase tracking-wide text-ink">Hidden</span>}
            </p>
          </div>
          <div className="flex flex-wrap items-center">
            <a href={`${base}/${encodeURIComponent(i.key)}`} className="inline-flex min-h-11 items-center px-3 font-heading text-[12px] font-semibold uppercase tracking-[0.06em] text-ink underline underline-offset-4">
              Edit
            </a>
            <ItemActions kind={kind} id={i.key} source={i.source} hidden={i.hidden} />
          </div>
        </li>
      ))}
    </ul>
  );
}
