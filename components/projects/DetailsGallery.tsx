"use client";

import dynamic from "next/dynamic";
import { useCallback, useState, type CSSProperties } from "react";
import Media from "@/components/ui/Media";
import type { Detail } from "@/lib/content/types";

const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });
const ratio = { tall: "aspect-[4/5]", square: "aspect-square", wide: "aspect-[3/2]" } as const;

/** Close-up mosaic (3 columns desktop, 2 tablet, 1 mobile) with hover captions and a lightbox (spec 8.5). */
export default function DetailsGallery({ items }: { items: Detail[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <>
      <ul className="columns-1 gap-1.5 sm:columns-2 lg:columns-3 [&>li]:mb-1.5" data-reveal="list">
        {items.map((d, k) => (
          <li key={d.caption} className="break-inside-avoid" style={{ "--i": k % 3 } as CSSProperties}>
            <button type="button" onClick={() => setOpen(k)} className="hover-tile w-full text-left">
              <div className={`zoom relative w-full ${ratio[d.aspect]}`}>
                <Media media={d.media} className="absolute inset-0" sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" />
              </div>
              <span className="ov on-dark">
                <span className="font-heading text-[18px] font-medium">{d.caption}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox items={items.map((d) => ({ media: d.media, caption: d.caption }))} start={open} onClose={close} />}
    </>
  );
}
