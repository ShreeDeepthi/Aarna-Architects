"use client";

import { useEffect, useRef, useState } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import Media from "@/components/ui/Media";
import type { Testimonial } from "@/lib/content/types";

const ADVANCE_MS = 9000;

/** First `max` words of a verbatim quote, cut at a word boundary (never altering the words themselves). */
export const excerpt = (text: string, max = 48) => {
  const w = text.split(/\s+/);
  return w.length <= max ? text : w.slice(0, max).join(" ").replace(/[,;:–-]$/, "") + "…";
};

/**
 * One large quote at a time (spec 8.1.7): 1200ms cross-fade, auto-advance every 9s, paused on hover and
 * focus and via an explicit control. Deliberately NO aria-live (spec 12): auto-advancing live regions
 * are disruptive for screen-reader users.
 */
export default function TestimonialsCarousel({ items }: { items: Testimonial[] }) {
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
  const go = (d: number) => setI((x) => (x + d + n) % n);

  return (
    <section
      className="surface-light relative"
      aria-roledescription="carousel"
      aria-label="Testimonials"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
    >
      <div className="container-x section">
        <p className="label" data-reveal="fade">
          Kind words
        </p>
        <div className="mt-10 grid">
          {items.map((t, k) => {
            const active = k === i;
            const body = t.paragraphs[0] ?? "";
            return (
              <figure
                key={t.id}
                aria-hidden={!active}
                inert={!active}
                className="[grid-area:1/1] transition-opacity duration-[1200ms] ease-[var(--ease-soft)]"
                style={{ opacity: active ? 1 : 0 }}
              >
                <blockquote className="font-display max-w-[30ch] text-[clamp(1.75rem,3.6vw,3.25rem)] font-light leading-[1.2] md:max-w-[36ch]">
                  &ldquo;{excerpt(body)}&rdquo;
                </blockquote>
                <figcaption className="mt-10 flex items-center gap-5">
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden">
                    <Media media={{ kind: "image", alt: "", tone: k + 3 }} className="h-full w-full" sizes="56px" kenburns={false} label={false} />
                  </div>
                  <div>
                    <p className="label">{t.author}</p>
                    <p className="mt-1 text-[0.95rem] opacity-80">
                      {t.projectSlug ? (
                        <TransitionLink href={`/projects/${t.projectSlug}`} className="body-link">
                          {t.project}
                        </TransitionLink>
                      ) : (
                        t.project
                      )}
                    </p>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-6">
          <TransitionLink href="/testimonials" className="label link-draw inline-flex min-h-11 items-center">
            Read all testimonials →
          </TransitionLink>
          <div className="flex items-center gap-2">
            <span className="label mr-3 tabular-nums" aria-hidden="true">
              {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
            <button type="button" onClick={() => go(-1)} className="btn !min-h-11 !px-4 !tracking-normal">
              <span aria-hidden="true">←</span>
              <span className="sr-only-x">Previous testimonial</span>
            </button>
            <button type="button" onClick={() => go(1)} className="btn !min-h-11 !px-4 !tracking-normal">
              <span aria-hidden="true">→</span>
              <span className="sr-only-x">Next testimonial</span>
            </button>
            {!reduce && (
              <button type="button" onClick={() => setUserPaused((p) => !p)} className="label ml-2 inline-flex h-11 items-center px-3" aria-pressed={userPaused}>
                {userPaused ? "Play" : "Pause"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
