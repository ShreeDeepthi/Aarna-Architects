"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import Media from "@/components/ui/Media";
import type { GalleryItem } from "@/lib/content/types";
import type { LightboxItem } from "./Lightbox";

const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });

/** Project gallery (spec 8.4.5): alternating layouts, parallax + reveals, click opens the lightbox. */
export function ProjectGallery({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const lb: LightboxItem[] = items.map((g) => ({ media: g.media, caption: g.caption }));

  // Group: full -> its own row; pair / wide-tall -> two consecutive items per row.
  const rows: { layout: GalleryItem["layout"]; idx: number[] }[] = [];
  for (let k = 0; k < items.length; k++) {
    const it = items[k]!;
    const last = rows[rows.length - 1];
    if (it.layout !== "full" && last && last.layout === it.layout && last.idx.length === 1) last.idx.push(k);
    else rows.push({ layout: it.layout, idx: [k] });
  }

  const tile = (k: number, cls: string, ratio: string, parallax: number) => (
    <button
      key={k}
      type="button"
      onClick={() => setOpen(k)}
      data-cursor="view"
      className={`group block w-full ${cls}`}
    >
      <Media media={items[k]!.media} className={`w-full ${ratio}`} reveal parallax={parallax} sizes="(min-width:768px) 50vw, 100vw" />
    </button>
  );

  return (
    <>
      <div className="space-y-6 md:space-y-10">
        {rows.map((r, ri) => {
          if (r.layout === "full") return <div key={ri}>{tile(r.idx[0]!, "", "aspect-[16/9]", 0.1)}</div>;
          if (r.layout === "pair")
            return (
              <div key={ri} className="grid gap-6 md:grid-cols-2 md:gap-10">
                {r.idx.map((k) => tile(k, "", "aspect-[4/5]", 0.08))}
              </div>
            );
          return (
            <div key={ri} className="grid items-end gap-6 md:grid-cols-12 md:gap-10">
              {r.idx.map((k, pos) => tile(k, pos === 0 ? "md:col-span-8" : "md:col-span-4", pos === 0 ? "aspect-[3/2]" : "aspect-[4/5]", 0.12))}
            </div>
          );
        })}
      </div>
      {open !== null && <Lightbox items={lb} start={open} onClose={close} />}
    </>
  );
}

/** Opens a single film in the lightbox. Renders nothing unless the hero has a Mux playback ID. */
export function FilmButton({ media }: { media: GalleryItem["media"] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  if (!media.muxPlaybackId) return null;
  return (
    <>
      <button type="button" data-cursor="play" onClick={() => setOpen(true)} className="btn text-bone-50">
        <span>Play film</span>
        <span className="arrow" aria-hidden="true">
          →
        </span>
      </button>
      {open && <Lightbox items={[{ media, caption: media.summary }]} start={0} onClose={close} />}
    </>
  );
}
