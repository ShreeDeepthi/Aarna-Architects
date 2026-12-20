"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { prefersReducedMotion, signalReady, whenClear } from "@/lib/motion";

/**
 * Scroll reveals, with no animation library: an IntersectionObserver adds `is-in` and CSS does the
 * rest (fade up 40px over 0.9s, see motion.css).
 *   data-reveal         fades up when it enters the viewport
 *   data-reveal="list"  its children fade up one after another (--i stagger)
 *   data-ghost          watermark letters appear one by one
 *   data-count-to       a number that ticks up (data-count-from, optional)
 * Mounted from the route template, so every navigation re-scans the new page.
 */
export default function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.getElementById("main");
    if (!root) return;
    const html = document.documentElement;
    let cancelled = false;
    let io: IntersectionObserver | undefined;
    let mo: MutationObserver | undefined;
    const raf: number[] = [];

    const count = (el: HTMLElement) => {
      const to = Number(el.dataset.countTo);
      const from = Number(el.dataset.countFrom ?? 0);
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / 1800);
        el.textContent = String(Math.round(from + (to - from) * (1 - (1 - p) ** 3)));
        if (p < 1) raf.push(requestAnimationFrame(tick));
      };
      raf.push(requestAnimationFrame(tick));
    };

    const reveal = (el: Element) => {
      el.classList.add("is-in");
      if (el instanceof HTMLElement && el.dataset.countTo) count(el);
    };

    const run = async () => {
      await document.fonts.ready;
      if (cancelled) return;

      root.querySelectorAll<HTMLElement>("[data-reveal='list']").forEach((list) =>
        Array.from(list.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i))),
      );
      if (prefersReducedMotion()) {
        // Reduced motion: no reveals; counters show their final value.
        root.querySelectorAll<HTMLElement>("[data-count-to]").forEach((el) => (el.textContent = el.dataset.countTo ?? ""));
        delete html.dataset.motion;
        signalReady(pathname);
        return;
      }

      const targets = root.querySelectorAll("[data-reveal], [data-ghost], [data-count-to]");
      const clear = whenClear();
      io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            io?.unobserve(e.target);
            // First paint: the page is still under the white cover, so first-screen items are marked at once.
            if (html.dataset.fade === "load") reveal(e.target);
            else void clear.then(() => !cancelled && reveal(e.target));
          }
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      );
      targets.forEach((t) => io!.observe(t));
      // Elements added after this scan (a filter tab re-rendering the project grid, late client rendering) would
      // stay at opacity 0 until a refresh, so watch for them and observe them too.
      const SEL = "[data-reveal], [data-ghost], [data-count-to]";
      mo = new MutationObserver((muts) => {
        for (const m of muts)
          m.addedNodes.forEach((n) => {
            if (!(n instanceof HTMLElement)) return;
            const found = [...(n.matches(SEL) ? [n] : []), ...Array.from(n.querySelectorAll<HTMLElement>(SEL))];
            found.forEach((el) => {
              if (el.dataset.reveal === "list") Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i)));
              if (!el.classList.contains("is-in")) io?.observe(el);
            });
          });
      });
      mo.observe(root, { childList: true, subtree: true });
      signalReady(pathname);
    };

    void run().catch(() => {
      delete html.dataset.motion;
      signalReady(pathname);
    });
    // Safety net: never leave content hidden if something fails.
    const safety = window.setTimeout(() => {
      root.querySelectorAll("[data-reveal], [data-ghost]").forEach((e) => e.classList.add("is-in"));
      signalReady(pathname);
    }, 8000);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
      io?.disconnect();
      mo?.disconnect();
      raf.forEach(cancelAnimationFrame);
    };
  }, [pathname]);

  return null;
}
