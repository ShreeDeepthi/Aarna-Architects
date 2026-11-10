"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import Media from "@/components/ui/Media";
import type { Detail } from "@/lib/content/types";

const Lightbox = dynamic(() => import("./Lightbox"), { ssr: false });
const ratio = { tall: "aspect-[4/5]", square: "aspect-square", wide: "aspect-[3/2]" } as const;

/** Masonry (3 columns desktop, 2 tablet, 1 mobile) with hover captions and a lightbox (spec 8.5). */
export default function DetailsGallery({ items }: { items: Detail[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const close = useCallback(() => setOpen(null), []);
  return (
    <>
      <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3 [&>li]:mb-6" data-reveal="list">
        {items.map((d, k) => (
          <li key={d.caption} className="break-inside-avoid">
            <button
              type="button"
              data-cursor="view"
              onClick={() => setOpen(k)}
              className="group relative block w-full overflow-hidden text-left"
            >
              <Media media={d.media} className={`w-full ${ratio[d.aspect]}`} sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" label={false} />
              <span className="label absolute inset-x-0 bottom-0 translate-y-full bg-forest-950/85 px-4 py-3 text-bone-50 transition-transform duration-[700ms] ease-[var(--ease-out)] group-hover:translate-y-0 group-focus-visible:translate-y-0">
                {d.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {open !== null && <Lightbox items={items.map((d) => ({ media: d.media, caption: d.caption }))} start={open} onClose={close} />}
    </>
  );
}
