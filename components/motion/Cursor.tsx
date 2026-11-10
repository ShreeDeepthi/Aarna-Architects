"use client";

import { useEffect, useRef } from "react";

/**
 * Desktop fine-pointer cursor ring (spec 5.6): 14px bone-50 ring, mix-blend-mode difference,
 * follows with 0.18 smoothing; 84px with "View" over project cards ([data-cursor="view"]),
 * "Play" over videos ([data-cursor="play"]), 6px over links. Hidden on touch.
 */
export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const r = ring.current;
    const l = label.current;
    if (!mq.matches || !r || !l) return;

    let x = -100;
    let y = -100;
    let cx = x;
    let cy = y;
    let size = 14;
    let target = 14;
    let text = "";
    let raf = 0;

    const tick = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      size += (target - size) * 0.18;
      r.style.transform = `translate3d(${cx - 42}px, ${cy - 42}px, 0) scale(${size / 84})`;
      l.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      r.style.opacity = "1";
    };
    const onOver = (e: Event) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-cursor], a, button, [role='button'], input, select, textarea, summary");
      const mode = el?.dataset.cursor ?? (el ? "link" : "");
      target = mode === "view" || mode === "play" ? 84 : mode === "link" ? 6 : 14;
      text = mode === "view" ? "View" : mode === "play" ? "Play" : "";
      l.textContent = text;
      l.style.opacity = text ? "1" : "0";
    };
    const onLeave = () => {
      r.style.opacity = "0";
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[100] hidden [@media(pointer:fine)_and_(hover:hover)]:block">
      <div
        ref={ring}
        className="absolute left-0 top-0 h-[84px] w-[84px] rounded-full border border-bone-50 opacity-0 mix-blend-difference"
        style={{ transform: "translate3d(-100px,-100px,0) scale(0.1667)", willChange: "transform", transition: "opacity 400ms" }}
      />
      <span
        ref={label}
        className="label absolute left-0 top-0 text-bone-50 opacity-0 mix-blend-difference"
        style={{ transition: "opacity 400ms", willChange: "transform" }}
      />
    </div>
  );
}
