"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Media from "@/components/ui/Media";
import type { MediaData } from "@/lib/content/types";
import { getLenis } from "@/lib/lenis-ref";
import { track } from "@/lib/motion";

// Mux is only ever loaded when a film is actually opened. Mux Data tracking is disabled (no third-party calls).
const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), { ssr: false });

export type LightboxItem = { media: MediaData; caption?: string };

const FOCUSABLE = "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])";

/**
 * Full-screen lightbox (spec 7): forest-950 at 96%, 1000ms cross-fade, arrows, keyboard (left/right/Esc),
 * swipe on touch, caption + counter ("03 / 24"), focus trapped and restored on close.
 */
export default function Lightbox({ items, start, onClose }: { items: LightboxItem[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const root = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const n = items.length;
  const go = useCallback((d: number) => setI((x) => (x + d + n) % n), [n]);

  useEffect(() => {
    track("lightbox_open");
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.style.overflow = "hidden";
    getLenis()?.stop();
    root.current?.querySelector<HTMLElement>("button")?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab") {
        const f = Array.from(root.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
        const first = f[0];
        const last = f[f.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
      getLenis()?.start();
      prev?.focus();
    };
  }, [go, onClose]);

  const cur = items[i];
  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery"
      className="fixed inset-0 z-[80] bg-forest-950/[0.96] text-bone-50"
      onTouchStart={(e) => (touch.current = e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) => {
        const x0 = touch.current;
        const x1 = e.changedTouches[0]?.clientX;
        touch.current = null;
        if (x0 != null && x1 != null && Math.abs(x1 - x0) > 50) go(x1 < x0 ? 1 : -1);
      }}
    >
      <button type="button" onClick={onClose} className="label absolute right-4 top-4 z-10 flex h-11 min-w-11 items-center justify-center px-3 md:right-8 md:top-6">
        Close
      </button>

      <div className="absolute inset-x-4 bottom-24 top-20 md:inset-x-24 md:bottom-28">
        {items.map((it, k) => {
          const near = k === i || k === (i + 1) % n || k === (i - 1 + n) % n;
          if (!near) return null;
          return (
            <div
              key={k}
              aria-hidden={k !== i}
              className="absolute inset-0 transition-opacity duration-[1000ms] ease-[var(--ease-soft)]"
              style={{ opacity: k === i ? 1 : 0, pointerEvents: k === i ? "auto" : "none" }}
            >
              {it.media.muxPlaybackId ? (
                k === i && (
                  <MuxPlayer
                    playbackId={it.media.muxPlaybackId}
                    streamType="on-demand"
                    accentColor="#c2a15f"
                    muted
                    autoPlay="muted"
                    disableTracking
                    title={it.media.alt}
                    onPlay={() => track("video_play", { location: "lightbox" })}
                    style={{ width: "100%", height: "100%" }}
                  />
                )
              ) : (
                <Media media={it.media} className="h-full w-full !bg-transparent" kenburns={false} sizes="100vw" label={false} />
              )}
            </div>
          );
        })}
      </div>

      {n > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} className="label absolute left-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center text-2xl md:left-6">
            <span aria-hidden="true">←</span>
            <span className="sr-only-x">Previous image</span>
          </button>
          <button type="button" onClick={() => go(1)} className="label absolute right-2 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center text-2xl md:right-6">
            <span aria-hidden="true">→</span>
            <span className="sr-only-x">Next image</span>
          </button>
        </>
      )}

      <div className="absolute inset-x-4 bottom-6 flex items-end justify-between gap-6 md:inset-x-24">
        <p className="max-w-[60ch] text-[0.95rem] text-sage-300">{cur?.caption ?? cur?.media.alt}</p>
        <p className="label tabular-nums">
          <span aria-hidden="true">
            {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <span className="sr-only-x">
            Image {i + 1} of {n}
          </span>
        </p>
      </div>
    </div>
  );
}
