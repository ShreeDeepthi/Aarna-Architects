"use client";

import { useState } from "react";

/**
 * Slow marquee (~70s per loop) of award names (spec 8.1.6). Pauses on hover/focus, and has an explicit
 * pause control because moving content must be stoppable for keyboard and touch users (WCAG 2.2.2).
 */
export default function AwardsBand({ names }: { names: string[] }) {
  const [paused, setPaused] = useState(false);
  const row = (hidden?: boolean) => (
    <ul className={`flex shrink-0 items-center ${hidden ? "marquee-dup" : ""}`} aria-hidden={hidden || undefined}>
      {names.map((n) => (
        <li key={n} className="flex items-center">
          <span className="font-display whitespace-nowrap px-8 text-[clamp(1.75rem,3.4vw,3rem)] font-light italic">{n}</span>
          <span aria-hidden="true" className="h-1.5 w-1.5 rotate-45 bg-brass-400" />
        </li>
      ))}
    </ul>
  );

  return (
    <section className="surface-dark relative overflow-hidden py-14 md:py-20" aria-label="Awards and honours">
      <div className="container-x mb-8 flex items-center justify-between">
        <p className="label text-brass-400">Recognised by</p>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="label inline-flex h-11 items-center px-3 text-sage-300 hover:text-bone-50"
          aria-pressed={paused}
        >
          {paused ? "Resume" : "Pause"}
        </button>
      </div>
      <div className="marquee overflow-hidden" data-paused={paused}>
        <div className="marquee-track">
          {row()}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
