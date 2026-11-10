"use client";

import { useId, useState } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import type { Testimonial } from "@/lib/content/types";

const WORDS = 60;

/**
 * A testimonial, verbatim. Long quotes are truncated to about 60 words with an inline "Read more"
 * (spec 8.7); typos in the client's text are deliberately preserved.
 */
export default function QuoteCard({ t, large }: { t: Testimonial; large?: boolean }) {
  const full = t.paragraphs;
  const count = full.join(" ").split(/\s+/).length;
  const long = count > WORDS;
  const [open, setOpen] = useState(false);
  const id = useId();

  // Keep whole words; cut in the paragraph where the limit falls.
  let remaining = WORDS;
  const shown = open || !long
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
    <figure id={t.id} className="scroll-mt-32">
      <blockquote
        id={id}
        className={`space-y-4 ${large ? "font-display text-[clamp(1.5rem,2.6vw,2.4rem)] font-light leading-[1.25]" : "text-[1.02rem]"}`}
      >
        {shown.map((p, i) => (
          <p key={i}>{i === 0 ? <>&ldquo;{p}</> : p}{i === shown.length - 1 ? <>&rdquo;</> : null}</p>
        ))}
        {t.signOff && (open || !long) && <p className="italic">{t.signOff}</p>}
      </blockquote>
      {long && (
        <button type="button" className="label link-draw mt-4 inline-flex min-h-11 items-center" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          {open ? "Show less" : "Read more"}
        </button>
      )}
      <figcaption className="mt-6">
        <p className="label">{t.author}</p>
        {t.authorTitle && <p className="mt-1 text-[0.95rem] opacity-80">{t.authorTitle}</p>}
        <p className="mt-1 text-[0.95rem] opacity-80">
          {t.projectSlug ? (
            <TransitionLink href={`/projects/${t.projectSlug}`} className="body-link">
              {t.project}
            </TransitionLink>
          ) : (
            t.project
          )}
        </p>
      </figcaption>
    </figure>
  );
}
