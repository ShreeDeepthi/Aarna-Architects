"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Pollen and spores (spec 4.4.4): 24-40 tiny warm-white particles, 1-2px, 8-14s drift, 10% opacity.
 * Off on mobile and under reduced motion; paused when the tab is hidden or the section is off-screen.
 */
export default function Pollen({ count = 32 }: { count?: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(false);

  // Only desktop fine pointers without reduced motion ever get a canvas at all.
  useEffect(() => {
    setOn(
      window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
  }, []);

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || !on) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ps = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random(),
      period: 8 + Math.random() * 6, // seconds to cross the section
      sway: 4 + Math.random() * 10,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const b = cv.getBoundingClientRect();
      w = b.width;
      h = b.height;
      cv.width = w * dpr;
      cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(cv);
    resize();

    let last = performance.now();
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "rgba(244,241,232,0.10)";
      for (const p of ps) {
        p.y -= dt / p.period;
        p.phase += dt * 0.4;
        if (p.y < -0.02) {
          p.y = 1.02;
          p.x = Math.random();
        }
        ctx.beginPath();
        ctx.arc(p.x * w + Math.sin(p.phase) * p.sway, p.y * h, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(frame);

    const io = new IntersectionObserver(([e]) => (visible = !!e?.isIntersecting));
    io.observe(cv);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [count, on]);

  if (!on) return null;
  return <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
