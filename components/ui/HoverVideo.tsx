"use client";

import { useEffect, useRef, useState } from "react";

/**
 * 6s muted preview loop (spec 6.2). Desktop: plays on hover/focus of the nearest `.group`.
 * Mobile: plays when 60% in view. The <video> is mounted lazily and never has audio.
 */
export default function HoverVideo({ mp4, webm, poster }: { mp4?: string; webm?: string; poster?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const host = el.closest<HTMLElement>(".group") ?? el;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const start = () => {
      setMounted(true);
      void video.current?.play().catch(() => {});
    };
    const stop = () => video.current?.pause();

    if (fine) {
      host.addEventListener("pointerenter", start);
      host.addEventListener("pointerleave", stop);
      host.addEventListener("focusin", start);
      host.addEventListener("focusout", stop);
      return () => {
        host.removeEventListener("pointerenter", start);
        host.removeEventListener("pointerleave", stop);
        host.removeEventListener("focusin", start);
        host.removeEventListener("focusout", stop);
      };
    }
    const io = new IntersectionObserver(([e]) => (e?.isIntersecting ? start() : stop()), { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (mounted) void video.current?.play().catch(() => {});
  }, [mounted]);

  return (
    <div ref={wrap} className="absolute inset-0 opacity-0 transition-opacity duration-[1200ms] group-hover:opacity-100">
      {mounted && (
        <video ref={video} muted loop playsInline preload="metadata" poster={poster} className="h-full w-full object-cover">
          {webm && <source src={webm} type="video/webm" />}
          {mp4 && <source src={mp4} type="video/mp4" />}
        </video>
      )}
    </div>
  );
}
