"use client";

import { useEffect } from "react";
import { getLenis, setLenis } from "@/lib/lenis-ref";

/**
 * One Lenis instance, wired to GSAP's ticker + ScrollTrigger (docs/DECISIONS.md D-002).
 * Lenis and GSAP are dynamically imported so they stay out of the initial bundle.
 * Disabled entirely under prefers-reduced-motion and on touch (native scrolling).
 */
export default function SmoothScroll() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const touch = window.matchMedia("(pointer: coarse)");
    let cleanup: (() => void) | undefined;
    let cancelled = false;

    const start = async () => {
      if (reduce.matches || touch.matches || getLenis()) return;
      const [{ default: Lenis }, { gsap }, { ScrollTrigger }] = await Promise.all([
        import("lenis"),
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (cancelled || getLenis()) return;
      gsap.registerPlugin(ScrollTrigger);

      const lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.85, smoothWheel: true });
      setLenis(lenis);
      lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      cleanup = () => {
        gsap.ticker.remove(tick);
        lenis.destroy();
        setLenis(null);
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

  return null;
}
