"use client";

import { useEffect, useRef, useState } from "react";
import TransitionLink from "@/components/motion/TransitionLink";
import Media from "@/components/ui/Media";
import type { Project } from "@/lib/content/types";
import { categoryLabel } from "@/lib/content/projects";
import { loadGsap } from "@/lib/motion";

type Item = Pick<Project, "slug" | "title" | "location" | "year" | "category" | "hero">;

/**
 * Pinned horizontal scroll of 6 projects (spec 8.1.5): cards 60vw wide, parallax images, 01 / 06 counter,
 * "View" on hover. Below 1024px (and under reduced motion) it is a plain vertical stack.
 */
export default function SelectedWorks({ items }: { items: Item[] }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    if (!mq.matches || !section.current || !track.current) return;
    let revert: (() => void) | undefined;
    let cancelled = false;

    void (async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      await document.fonts.ready;
      if (cancelled || !section.current || !track.current) return;
      const sec = section.current;
      const tr = track.current;

      const ctx = gsap.context(() => {
        const dist = () => Math.max(0, tr.scrollWidth - window.innerWidth + 2 * 40);
        const tween = gsap.to(tr, {
          x: () => -dist(),
          ease: "none",
          scrollTrigger: {
            trigger: sec,
            start: "top top",
            end: () => `+=${dist()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
            onUpdate: (self) => setIdx(Math.round(self.progress * (items.length - 1))),
          },
        });
        tr.querySelectorAll<HTMLElement>("[data-hparallax]").forEach((el) => {
          gsap.fromTo(
            el,
            { xPercent: -5 },
            {
              xPercent: 5,
              ease: "none",
              scrollTrigger: { trigger: el.parentElement, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          );
        });
      }, sec);
      revert = () => ctx.revert();
      ScrollTrigger.refresh();
    })();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [items.length]);

  // The outer div is the React-owned node: ScrollTrigger's pin-spacer moves the <section> inside it, so React
  // always removes this wrapper (never the relocated section), which avoids a removeChild error on unmount.
  return (
    <div>
    <section ref={section} className="surface-mist relative overflow-hidden" aria-labelledby="selected-title">
      <div className="container-x flex items-end justify-between pb-8 pt-16 md:pt-24 lg:pb-6 lg:pt-[calc(var(--header-h)+8px)]">
        <h2 id="selected-title" className="max-w-[14ch] text-[clamp(2rem,4vw,3.75rem)]" data-reveal="lines">
          Selected <em className="italic">works</em>
        </h2>
        <p className="font-display hidden text-3xl tabular-nums lg:block" aria-hidden="true">
          {String(idx + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </p>
      </div>

      <div
        ref={track}
        className="flex flex-col gap-12 px-[var(--gutter)] pb-[72px] lg:w-max lg:flex-row lg:gap-10 lg:px-10 lg:pb-14"
      >
        {items.map((p, i) => (
          <TransitionLink
            key={p.slug}
            href={`/projects/${p.slug}`}
            viewTransition
            data-cursor="view"
            className="group block lg:w-[60vw] lg:shrink-0"
          >
            <div data-vt-image className="relative aspect-[3/2] overflow-hidden lg:aspect-auto lg:h-[58vh]">
              <div data-hparallax className="absolute inset-y-0 left-[-5%] w-[110%]">
                <div className="absolute inset-0 transition-transform duration-[1400ms] ease-[var(--ease-soft)] group-hover:scale-[1.05]">
                  <Media media={p.hero} className="h-full w-full" sizes="(min-width:1024px) 66vw, 100vw" label={false} />
                </div>
              </div>
            </div>
            <div className="mt-5 flex items-baseline justify-between gap-6">
              <div>
                <p className="label opacity-70">
                  {String(i + 1).padStart(2, "0")} · {categoryLabel(p.category)}
                </p>
                <h3 className="font-display mt-1 text-3xl font-light leading-tight md:text-4xl">{p.title}</h3>
              </div>
              <p className="label hidden text-right opacity-80 md:block">{p.location}</p>
            </div>
          </TransitionLink>
        ))}
      </div>
    </section>
    </div>
  );
}
