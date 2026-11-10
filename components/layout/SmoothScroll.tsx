"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One Lenis instance, wired to GSAP's ticker + ScrollTrigger (docs/DECISIONS.md D-002).
 * Lenis and GSAP are dynamically imported so they stay out of the initial bundle.
 * Disabled entirely under prefers-reduced-motion and on touch (native scrolling).
 */
type LenisInstance = import("lenis").default;
let lenisRef: LenisInstance | null = null;

export function getLenis() {
  return lenisRef;
}

export default function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touch = window.matchMedia("(pointer: coarse)");
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      if (reduce.matches || touch.matches || lenisRef) return;
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || lenisRef) return;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.85, smoothWheel: true });
      lenisRef = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        lenisRef = null;
      };
    };

    const stop = () => {
      cleanup?.();
      cleanup = undefined;
    };
    const onChange = () => {
      if (reduce.matches || touch.matches) stop();
      else void start();
    };

    void start();
    reduce.addEventListener("change", onChange);
    touch.addEventListener("change", onChange);
    return () => {
      cancelled = true;
      reduce.removeEventListener("change", onChange);
      touch.removeEventListener("change", onChange);
      stop();
    };
  }, []);

  // Route change: reset scroll. Phase 2's TransitionProvider takes over the timing; ScrollTrigger
  // instances are scoped with useGSAP/gsap.context in each component and revert on unmount.
  useEffect(() => {
    if (lenisRef) lenisRef.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}
