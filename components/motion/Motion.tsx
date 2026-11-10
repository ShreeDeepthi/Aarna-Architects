"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { loadGsap, prefersReducedMotion, signalReady, whenClear } from "@/lib/motion";

/**
 * Scroll choreography driven by data attributes, so server components stay server components:
 *   data-reveal="lines"   heading split by line, 40px rise from a mask, 1400ms, stagger 110ms
 *   data-reveal="fade"    fade + rise 24px, 1200ms
 *   data-reveal="image"   clip-path reveal 1600ms, inner scale 1.12 -> 1.0 over 2200ms
 *   data-reveal="list"    children stagger 100ms
 *   data-reveal="words"   words brighten 25% -> 100% while scrolling through (scrubbed)
 *   data-reveal="count"   number ticks up over 1800ms (data-count-to, optional data-count-from)
 *   data-reveal="draw"    SVG strokes draw themselves in
 *   data-parallax="0.1"   inner layer travels that fraction of its height (images 8-14%, video 6%)
 * Triggers at 85% of the viewport, plays once, and waits until no veil covers the page.
 * Mounted from the route template, so every navigation re-scans and kills the previous triggers.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.getElementById("main");
    if (!root) return;
    const html = document.documentElement;
    let cancelled = false;
    let revert: (() => void) | undefined;

    const unhide = () => {
      delete html.dataset.motion;
    };

    const run = async () => {
      await document.fonts.ready;
      if (cancelled) return;

      if (prefersReducedMotion()) {
        // Reduced motion: no reveals, no parallax; counters show their final value.
        root.querySelectorAll<HTMLElement>("[data-reveal='count']").forEach((el) => {
          el.textContent = el.dataset.countTo ?? el.textContent;
        });
        unhide();
        signalReady(pathname);
        return;
      }

      const { gsap, ScrollTrigger, SplitText } = await loadGsap();
      if (cancelled) return;
      const clear = whenClear();

      const ctx = gsap.context(() => {
        const play = (trigger: Element, tween: () => gsap.core.Animation | undefined, start = "top 85%") => {
          let tw: gsap.core.Animation | undefined;
          let ok = false;
          ScrollTrigger.create({
            trigger,
            start,
            once: true,
            onEnter: () => {
              void clear.then(() => {
                ok = true;
                (tw ??= tween())?.play();
              });
            },
          });
          return () => ok;
        };

        root.querySelectorAll<HTMLElement>("[data-reveal='lines']").forEach((el) => {
          let tw: gsap.core.Animation | undefined;
          let started = false;
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              gsap.set(el, { autoAlpha: 1 });
              tw = gsap.from(self.lines, {
                y: 40,
                autoAlpha: 0,
                duration: 1.4,
                stagger: 0.11,
                ease: "power4.out",
                paused: !started,
              });
              return tw;
            },
          });
          const onLoad = el.dataset.revealOn === "load";
          ScrollTrigger.create({
            trigger: el,
            start: onLoad ? "top bottom" : "top 85%",
            once: true,
            onEnter: () => {
              void clear.then(() => {
                started = true;
                tw?.play();
              });
            },
          });
        });

        root.querySelectorAll<HTMLElement>("[data-reveal='fade']").forEach((el) => {
          gsap.set(el, { autoAlpha: 0, y: 24 });
          play(el, () =>
            gsap.to(el, { autoAlpha: 1, y: 0, duration: 1.2, ease: "power3.out", delay: Number(el.dataset.delay ?? 0), paused: true }),
          );
        });

        root.querySelectorAll<HTMLElement>("[data-reveal='image']").forEach((el) => {
          const inner = el.querySelector<HTMLElement>("[data-reveal-inner]");
          gsap.set(el, { autoAlpha: 1, clipPath: "inset(0 0 100% 0)" });
          if (inner) gsap.set(inner, { scale: 1.12 });
          play(el, () => {
            const tl = gsap.timeline({ paused: true, delay: Number(el.dataset.delay ?? 0) });
            tl.to(el, { clipPath: "inset(0 0 0% 0)", duration: 1.6, ease: "power3.inOut" }, 0);
            if (inner) tl.to(inner, { scale: 1, duration: 2.2, ease: "power3.out" }, 0);
            return tl;
          });
        });

        root.querySelectorAll<HTMLElement>("[data-reveal='list']").forEach((el) => {
          const items = Array.from(el.children);
          gsap.set(el, { autoAlpha: 1 });
          gsap.set(items, { autoAlpha: 0, y: 24 });
          play(el, () => gsap.to(items, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.1, ease: "power3.out", paused: true }));
        });

        root.querySelectorAll<HTMLElement>("[data-reveal='words']").forEach((el) => {
          const words = Array.from(el.querySelectorAll<HTMLElement>("[data-word]"));
          gsap.set(el, { autoAlpha: 1 });
          gsap.fromTo(
            words,
            { opacity: 0.25 },
            {
              opacity: 1,
              ease: "none",
              stagger: 0.1,
              scrollTrigger: { trigger: el, start: "top 80%", end: "bottom 45%", scrub: true },
            },
          );
        });

        root.querySelectorAll<HTMLElement>("[data-reveal='count']").forEach((el) => {
          const to = Number(el.dataset.countTo ?? el.textContent);
          const from = Number(el.dataset.countFrom ?? 0);
          const state = { v: from };
          gsap.set(el, { autoAlpha: 1 });
          el.textContent = String(from);
          play(el, () =>
            gsap.to(state, {
              v: to,
              duration: 1.8,
              ease: "power2.out",
              paused: true,
              onUpdate: () => {
                el.textContent = String(Math.round(state.v));
              },
            }),
          );
        });

        root.querySelectorAll<SVGElement>("[data-reveal='draw']").forEach((el) => {
          const paths = Array.from(el.querySelectorAll<SVGGeometryElement>("path"));
          gsap.set(el, { autoAlpha: 1 });
          paths.forEach((p) => {
            const len = p.getTotalLength();
            gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
          });
          play(el, () => gsap.to(paths, { strokeDashoffset: 0, duration: 3.2, stagger: 0.04, ease: "power2.inOut", paused: true }));
        });

        root.querySelectorAll<HTMLElement>("[data-parallax]").forEach((el) => {
          const v = Number(el.dataset.parallax ?? 0.1);
          const inner = el.querySelector<HTMLElement>("[data-parallax-inner]");
          if (!inner) return;
          gsap.fromTo(
            inner,
            { yPercent: -v * 50 },
            {
              yPercent: v * 50,
              ease: "none",
              scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
            },
          );
        });
      }, root);

      revert = () => ctx.revert();
      unhide();
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
        signalReady(pathname);
      });
    };

    run().catch(() => {
      unhide();
      signalReady(pathname);
    });
    // Safety net: never leave content hidden if GSAP fails to load.
    const safety = window.setTimeout(() => {
      unhide();
      signalReady(pathname);
    }, 6000);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      revert?.();
    };
  }, [pathname]);

  return null;
}
