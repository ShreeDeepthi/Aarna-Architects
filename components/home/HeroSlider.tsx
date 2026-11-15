"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Media from "@/components/ui/Media";
import type { MediaData } from "@/lib/content/types";
import { track, whenClear } from "@/lib/motion";

type Slide = { caption: string; media: MediaData };

const DWELL_MS = 6000;

/**
 * Home hero, modelled on the reference: a 628px monochrome slider with a dark overlay, a 1s cross-fade and
 * slow zoom per slide, a centred light-weight caption, and 01-09 style numbered buttons down the left
 * with an outlined square on the active one. Only the active and next slides are loaded. Clips (when
 * footage exists) mount after load/idle and pause off-screen, in a hidden tab, or when the visitor
 * pauses. No aria-live (it auto-advances). Reduced motion: still image, no auto-advance.
 */
export default function HeroSlider({ slides }: { slides: Slide[] }) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [userPaused, setUserPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const [armed, setArmed] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0, 1]));
  const root = useRef<HTMLElement>(null);
  const videos = useRef<Record<number, HTMLVideoElement | null>>({});

  const next = (active + 1) % n;
  const running = !userPaused && !offscreen && !tabHidden && !reduce;

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    setPortrait(window.matchMedia("(max-width: 767px)").matches); // chosen once: rotation never restarts clips
    void whenClear().then(() => setArmed(true));
    const idle = () => {
      const w = window as Window & { requestIdleCallback?: (cb: () => void) => number };
      (w.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 300)))(() => setVideoReady(true));
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    const io = new IntersectionObserver(([e]) => setOffscreen(!e?.isIntersecting), { threshold: 0.15 });
    if (root.current) io.observe(root.current);
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("load", idle);
    };
  }, []);

  const go = useCallback(
    (i: number) => {
      const t = ((i % n) + n) % n;
      setActive((cur) => {
        if (cur !== t) setPrev(cur);
        return t;
      });
    },
    [n],
  );

  // Auto-advance
  useEffect(() => {
    if (!running || !armed) return;
    const t = window.setTimeout(() => go(active + 1), DWELL_MS);
    return () => window.clearTimeout(t);
  }, [active, running, armed, go]);

  useEffect(() => {
    setSeen((s) => (s.has(active) && s.has(next) ? s : new Set([...s, active, next])));
  }, [active, next]);

  useEffect(() => {
    for (const [i, v] of Object.entries(videos.current)) {
      if (!v) continue;
      if (Number(i) === active && running) void v.play().catch(() => {});
      else v.pause();
    }
  }, [active, running, videoReady]);

  const showVideo = (i: number) => videoReady && !reduce && (i === active || i === next);

  return (
    <section
      ref={root}
      className={`on-dark relative h-[min(628px,72svh)] min-h-[380px] w-full bg-ink text-white ${running ? "" : "paused"}`}
      aria-roledescription="carousel"
      aria-label="Featured spaces"
    >
      <h1 className="sr-only-x">Aarna Architects: Divine through Design</h1>

      <div className="absolute inset-0 overflow-hidden">
        {slides.map((s, i) => (
          <div
            key={i}
            aria-hidden={i !== active}
            className="absolute inset-0 transition-opacity duration-1000 ease-linear"
            style={{ opacity: i === active ? 1 : 0 }}
          >
            {seen.has(i) && (
              <div className={`absolute inset-0 ${i === active || i === prev ? "slide-zoom" : ""}`} key={i === active ? `a${active}` : `i${i}`}>
                <Media media={s.media} className="h-full w-full [&_img]:grayscale" priority={i === 0} sizes="100vw" />
                {s.media.kind === "video" && showVideo(i) && (
                  <video
                    ref={(el) => {
                      videos.current[i] = el;
                    }}
                    muted
                    loop
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 h-full w-full object-cover grayscale"
                    onPlay={() => i === active && track("video_play", { location: "hero" })}
                  >
                    {!portrait && s.media.webm && <source src={s.media.webm} type="video/webm" />}
                    <source src={portrait && s.media.portraitMp4 ? s.media.portraitMp4 : s.media.mp4} type="video/mp4" />
                  </video>
                )}
              </div>
            )}
          </div>
        ))}
        <div aria-hidden="true" className="absolute inset-0 bg-black/45" />
      </div>

      {/* Caption */}
      <div className="absolute inset-0 flex items-center justify-center pl-[68px] pr-5 text-center md:px-24">
        <div className="grid w-full max-w-[1000px]">
          {slides.map((s, i) => (
            <p
              key={i}
              aria-hidden={i !== active}
              className="font-heading text-[clamp(1.75rem,4.2vw,3.5rem)] font-light leading-[1.2] text-white [grid-area:1/1] [text-shadow:0_1px_24px_rgba(0,0,0,0.35)] transition-[opacity,transform] duration-1000 ease-out"
              style={{
                opacity: i === active ? 1 : 0,
                transform: i === active ? "none" : "translateY(24px)",
                transitionDelay: i === active ? "0.35s" : "0s",
              }}
            >
              {s.caption}
            </p>
          ))}
        </div>
      </div>

      {/* Numbered buttons down the left */}
      <div className="absolute left-3 top-1/2 flex -translate-y-1/2 flex-col gap-[5px] md:left-[50px] md:top-[82px] md:translate-y-0" role="group" aria-label="Choose slide">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => go(i)}
            aria-label={`Slide ${String(i + 1).padStart(2, "0")} of ${String(n).padStart(2, "0")}`}
            aria-current={i === active}
            className={`flex h-[46px] w-[46px] items-center justify-center border font-heading text-[20px] font-normal text-white transition-[border-color,background-color] duration-300 ${i === active ? "border-white" : "border-transparent hover:border-white/50"}`}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setUserPaused((p) => !p)}
        aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
        className="absolute bottom-4 right-4 flex h-11 items-center px-4 font-heading text-[12px] font-semibold uppercase tracking-[0.08em] text-white/90 hover:text-white md:right-[50px]"
      >
        {userPaused ? "Play" : "Pause"}
      </button>

      {/* The thin tan line that hangs below the slider, centred */}
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-[96px] left-1/2 z-10 hidden h-[150px] w-px bg-gold-400 md:block" />
    </section>
  );
}
