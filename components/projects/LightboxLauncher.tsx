"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import Media from "@/components/ui/Media";
import type { GalleryItem } from "@/lib/content/types";
import type { LightboxItem } from "./Lightbox";

const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });

/** Project gallery: a tight mosaic (full / pair / wide + tall rows), click opens the lightbox. */
export function ProjectGallery({ items }: { items: GalleryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  const lb: LightboxItem[] = items.map((g) => ({ media: g.media, caption: g.caption }));

  const rows: { layout: GalleryItem["layout"]; idx: number[] }[] = [];
  for (let k = 0; k < items.length; k++) {
    const it = items[k]!;
    const last = rows[rows.length - 1];
    if (it.layout !== "full" && last && last.layout === it.layout && last.idx.length === 1) last.idx.push(k);
    else rows.push({ layout: it.layout, idx: [k] });
  }

  // Real photographs keep their own proportions (most are portrait): a masonry of columns, not cropped rows.
  const real = items.length > 0 && items.every((g) => g.media.poster);
  if (real) {
    return (
      <>
        <ul className="columns-1 gap-1.5 sm:columns-2 lg:columns-3 [&>li]:mb-1.5" data-reveal>
          {items.map((g, k) => (
            <li key={k} className="break-inside-avoid">
              <button type="button" onClick={() => setOpen(k)} className="hover-tile w-full text-left">
                <div className="zoom relative w-full" style={{ aspectRatio: `${g.media.poster!.width} / ${g.media.poster!.height}` }}>
                  <Media media={g.media} className="absolute inset-0" sizes="(min-width:1024px) 380px, (min-width:640px) 50vw, 100vw" />
                </div>
                <span className="ov on-dark">
                  <span className="font-heading text-[13px] font-semibold uppercase tracking-[0.1em]">View</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        {open !== null && <Lightbox items={lb} start={open} onClose={close} />}
      </>
    );
  }

  const tile = (k: number, cls: string, ratio: string) => (
    <button key={k} type="button" onClick={() => setOpen(k)} className={`hover-tile w-full text-left ${cls}`}>
      <div className={`zoom relative w-full ${ratio}`}>
        <Media media={items[k]!.media} className="absolute inset-0" sizes="(min-width:768px) 50vw, 100vw" />
      </div>
      <span className="ov on-dark">
        <span className="font-heading text-[13px] font-semibold uppercase tracking-[0.1em]">View</span>
      </span>
    </button>
  );

  return (
    <>
      <div className="space-y-1.5" data-reveal>
        {rows.map((r, ri) => {
          if (r.layout === "full") return <div key={ri}>{tile(r.idx[0]!, "", "aspect-[16/9]")}</div>;
          if (r.layout === "pair")
            return (
              <div key={ri} className="grid gap-1.5 md:grid-cols-2">
                {r.idx.map((k) => tile(k, "", "aspect-[4/3]"))}
              </div>
            );
          return (
            <div key={ri} className="grid items-stretch gap-1.5 md:grid-cols-12">
              {r.idx.map((k, pos) => tile(k, pos === 0 ? "md:col-span-8" : "md:col-span-4", pos === 0 ? "aspect-[3/2]" : "aspect-[4/5] md:aspect-auto md:h-full md:min-h-[300px]"))}
            </div>
          );
        })}
      </div>
      {open !== null && <Lightbox items={lb} start={open} onClose={close} />}
    </>
  );
}

/** The wide picture at the top of a project page is cropped to its frame: clicking it shows it whole, followed by the gallery. */
export function HeroImage({ hero, items }: { hero: GalleryItem["media"]; items: GalleryItem[] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const lb: LightboxItem[] = [{ media: hero }, ...items.map((g) => ({ media: g.media, caption: g.caption }))];
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="hover-tile h-full w-full text-left">
        <div className="zoom absolute inset-0">
          <Media media={hero} className="absolute inset-0" priority sizes="(min-width:1180px) 1140px, 100vw" />
        </div>
        <span className="ov on-dark">
          <span className="font-heading text-[13px] font-semibold uppercase tracking-[0.1em]">View full image</span>
        </span>
      </button>
      {open && <Lightbox items={lb} start={0} onClose={close} />}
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
      <button type="button" onClick={() => setOpen(true)} className="btn">
        Play film
      </button>
      {open && <Lightbox items={[{ media, caption: media.summary }]} start={0} onClose={close} />}
    </>
  );
}
