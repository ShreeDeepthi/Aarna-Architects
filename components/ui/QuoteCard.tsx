"use client";

import { useId, useState } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import Media from "@/components/ui/Media";
import type { Testimonial } from "@/lib/content/types";

const WORDS = 60;

/**
 * A testimonial in the reference's boxed style: 1px frame, dark quote tab top right, round avatar, name,
 * verbatim text. Long quotes are truncated to about 60 words with an inline "Read more" (spec 8.7);
 * typos in the client's text are deliberately preserved.
 */
export default function QuoteCard({ t, tone = 0 }: { t: Testimonial; tone?: number }) {
  const full = t.paragraphs;
  const long = full.join(" ").split(/\s+/).length > WORDS;
  const [open, setOpen] = useState(false);
  const id = useId();

  let remaining = WORDS;
  const shown =
    open || !long
      ? full
      : full.reduce<string[]>((acc, para) => {
          if (remaining <= 0) return acc;
          const w = para.split(/\s+/);
          if (w.length <= remaining) {
            acc.push(para);
            remaining -= w.length;
          } else {
            acc.push(w.slice(0, remaining).join(" ") + "…");
            remaining = 0;
          }
          return acc;
        }, []);

  return (
    <figure id={t.id} className="relative scroll-mt-32 border border-line bg-white p-7 pr-9 md:p-9">
      <span aria-hidden="true" className="absolute right-[-1px] top-[-1px] flex h-[55px] w-[55px] items-center justify-center bg-charcoal font-heading text-[28px] font-bold italic leading-none text-white">
        &ldquo;
      </span>
      <div className="flex items-center gap-5">
        <div className="h-[90px] w-[90px] shrink-0 overflow-hidden rounded-full">
          <Media media={{ kind: "image", alt: "", tone }} className="h-full w-full" sizes="90px" />
        </div>
        <figcaption>
          <p className="font-heading text-[20px] font-medium text-ink">{t.author}</p>
          {t.authorTitle && <p className="text-[14px] leading-6">{t.authorTitle}</p>}
          <p className="text-[14px] leading-6">
            {t.projectSlug ? (
              <TransitionLink href={`/projects/${t.projectSlug}`} className="body-link">
                {t.project}
              </TransitionLink>
            ) : (
              t.project
            )}
          </p>
        </figcaption>
      </div>
      <blockquote id={id} className="mt-6 space-y-4">
        {shown.map((p, i) => (
          <p key={i}>
            {i === 0 ? <>&ldquo;{p}</> : p}
            {i === shown.length - 1 ? <>&rdquo;</> : null}
          </p>
        ))}
        {t.signOff && (open || !long) && <p className="italic">{t.signOff}</p>}
      </blockquote>
      {long && (
        <button type="button" className="mt-3 inline-flex min-h-11 items-center font-body text-[16px] text-gold-700 underline decoration-gold-400 underline-offset-4 hover:text-ink" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          {open ? "Show less" : "Read More"}
        </button>
      )}
    </figure>
  );
}
