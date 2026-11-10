"use client";

import { useEffect, useRef } from "react";
import { EASE, prefersReducedMotion, setVeil } from "@/lib/motion";

/**
 * First visit per session (spec 7). An inline script in the root layout sets html[data-preload]
 * before first paint (so there is no flash), and this component runs the sequence:
 * wordmark strokes in over 1600ms, a 1px brass line fills, then the screen lifts over 1000ms.
 * Minimum 2.2s, maximum 4s. Skipped on later visits and under reduced motion.
 */
export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const strokes = useRef<SVGTextElement[]>([]);

  useEffect(() => {
    const html = document.documentElement;
    const el = root.current;
    if (!el || !html.dataset.preload) return;

    const finish = () => {
      try {
        sessionStorage.setItem("aarna-seen", "1");
      } catch {}
      delete html.dataset.preload;
      setVeil("clear");
    };

    if (prefersReducedMotion()) {
      finish();
      return;
    }

    let cancelled = false;
    setVeil("covered");

    for (const t of strokes.current) {
      t.animate([{ strokeDashoffset: 900 }, { strokeDashoffset: 0 }], {
        duration: 1600,
        easing: EASE.inout,
        fill: "forwards",
      });
      t.animate([{ fillOpacity: 0 }, { fillOpacity: 1 }], {
        duration: 700,
        delay: 1500,
        easing: EASE.out,
        fill: "forwards",
      });
    }
    bar.current?.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: 2200,
      easing: "linear",
      fill: "forwards",
    });

    const minWait = new Promise<void>((r) => window.setTimeout(r, 2200));
    const maxWait = new Promise<void>((r) => window.setTimeout(r, 4000));
    const loaded = new Promise<void>((r) => {
      if (document.readyState === "complete") r();
      else window.addEventListener("load", () => r(), { once: true });
    });
    const ready = Promise.all([minWait, loaded, document.fonts.ready]);

    void Promise.race([ready, maxWait])
      .then(() => minWait)
      .then(async () => {
        if (cancelled) return;
        setVeil("clear"); // hero reveal begins as the screen lifts
        await el.animate([{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }], {
          duration: 1000,
          easing: EASE.inout,
          fill: "forwards",
        }).finished;
        finish();
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div
      ref={root}
      className="preloader surface-dark fixed inset-0 z-[95] items-center justify-center"
      aria-hidden="true"
    >
      <div className="flex w-[min(86vw,560px)] flex-col items-center">
        <svg viewBox="0 0 560 120" className="w-full" role="presentation">
          {[
            { text: "AARNA", y: 68, size: 72, track: 18 },
            { text: "ARCHITECTS", y: 108, size: 22, track: 12 },
          ].map((l, i) => (
            <text
              key={l.text}
              ref={(n) => {
                if (n) strokes.current[i] = n;
              }}
              x="280"
              y={l.y}
              textAnchor="middle"
              fontSize={l.size}
              letterSpacing={l.track}
              fontFamily="var(--font-jost), system-ui, sans-serif"
              fontWeight={300}
              stroke="#c2a15f"
              strokeWidth={0.8}
              fill="#f4f1e8"
              fillOpacity={0}
              strokeDasharray={900}
              strokeDashoffset={900}
            >
              {l.text}
            </text>
          ))}
        </svg>
        <div className="mt-8 h-px w-full bg-brass-400/25">
          <div ref={bar} className="h-full origin-left bg-brass-400" style={{ transform: "scaleX(0)" }} />
        </div>
      </div>
    </div>
  );
}
