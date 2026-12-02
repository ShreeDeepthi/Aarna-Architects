"use client";

import { useEffect, useRef, useState } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import Media from "@/components/ui/Media";
import type { Testimonial } from "@/lib/content/types";

const ADVANCE_MS = 8000;

/** First `max` words of a verbatim quote, cut at a word boundary (never altering the words themselves). */
const excerpt = (paras: string[], max = 70) => {
  const out: string[] = [];
  let left = max;
  for (const p of paras) {
    if (left <= 0) break;
    const w = p.split(/\s+/);
    if (w.length <= left) {
      out.push(p);
      left -= w.length;
    } else {
      out.push(w.slice(0, left).join(" ").replace(/[,;:–-]$/, "") + "…");
      left = 0;
    }
  }
  return out;
};

/**
 * Boxed testimonial slider with round pagination dots (reference). Cross-fades, auto-advances every 8s,
 * pauses on hover/focus and via an explicit control. Deliberately NO aria-live (spec 12).
 */
export default function TestimonialsSlider({ items }: { items: Testimonial[] }) {
  const [i, setI] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  const n = items.length;
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const running = !hover && !focus && !userPaused && !reduce && n > 1;
  useEffect(() => {
    if (!running) return;
    timer.current = window.setTimeout(() => setI((x) => (x + 1) % n), ADVANCE_MS);
    return () => window.clearTimeout(timer.current);
  }, [running, i, n]);

  if (n === 0) return null;

  return (
    <div
      className="wrap"
      aria-roledescription="carousel"
      aria-label="Testimonials"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
    >
      <div className="mx-auto grid max-w-[1140px]" data-reveal>
        {items.map((t, k) => {
          const active = k === i;
          return (
            <figure
              key={t.id}
              aria-hidden={!active}
              inert={!active}
              className="relative border border-line bg-white p-7 pr-9 transition-opacity duration-700 [grid-area:1/1] md:p-9"
              style={{ opacity: active ? 1 : 0, minHeight: 360 }}
            >
              <span aria-hidden="true" className="absolute right-[-1px] top-[-1px] flex h-[55px] w-[55px] items-center justify-center bg-charcoal font-heading text-[28px] font-bold italic leading-none text-white">
                &ldquo;
              </span>
              <div className="flex items-center gap-5">
                <div className="h-[90px] w-[90px] shrink-0 overflow-hidden rounded-full">
                  {t.thumb?.poster ? (
                    <Media media={{ ...t.thumb, alt: "" }} className="h-full w-full" sizes="90px" />
                  ) : (
                    <span aria-hidden="true" className="flex h-full w-full items-center justify-center bg-charcoal font-heading text-[32px] font-medium text-white">
                      {t.author.trim().charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <figcaption>
                  <p className="font-heading text-[20px] font-medium text-ink">{t.author}</p>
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
              <blockquote className="mt-6 space-y-4">
                {excerpt(t.paragraphs).map((p, pi, a) => (
                  <p key={pi}>
                    {pi === 0 ? <>&ldquo;{p}</> : p}
                    {pi === a.length - 1 ? <>&rdquo;</> : null}
                  </p>
                ))}
              </blockquote>
              <TransitionLink href={`/testimonials#${t.id}`} className="mt-4 inline-flex min-h-11 items-center text-gold-700 underline decoration-gold-400 underline-offset-4 hover:text-ink">
                Read More<span className="sr-only-x"> of {t.author}’s testimonial</span>
              </TransitionLink>
            </figure>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-x-0 gap-y-1" role="group" aria-label="Choose testimonial">
        {items.map((t, k) => (
          <button key={t.id} type="button" onClick={() => setI(k)} aria-label={`Show testimonial ${k + 1} of ${n}: ${t.author}`} aria-current={k === i} className="flex h-11 w-8 shrink-0 items-center justify-center sm:w-11">
            <span className={`block h-[5px] w-[5px] rounded-full bg-ink transition-all duration-300 ${k === i ? "h-[20px] w-[20px] border border-ink bg-transparent p-0 after:m-auto after:mt-[7px] after:block after:h-[4px] after:w-[4px] after:rounded-full after:bg-ink" : ""}`} />
          </button>
        ))}
        {!reduce && n > 1 && (
          <button type="button" onClick={() => setUserPaused((p) => !p)} aria-pressed={userPaused} className="ml-4 inline-flex h-11 items-center px-2 font-heading text-[12px] font-semibold uppercase tracking-[0.08em] text-ink">
            {userPaused ? "Play" : "Pause"}
          </button>
        )}
      </div>
    </div>
  );
}
