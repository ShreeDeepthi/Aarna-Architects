"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Media from "@/components/ui/Media";
import type { MediaData } from "@/lib/content/types";
import { loadGsap, track, whenClear } from "@/lib/motion";

type Slide = { caption: string; media: MediaData };

const SLIDE_MS = 9000; // nothing loops faster than 8s (spec 5.1)

/**
 * Home hero (spec 6.1, 8.1.1, CLAUDE.md decision 4).
 * - Poster is a real next/image with `priority`; <video> mounts only after load/idle.
 * - Only the active and next clip are mounted. Clips pause off-screen, when the tab is hidden, or
 *   when the visitor pauses (keyboard-accessible control, bottom-left). No audio at all.
 * - 2400ms cross-dissolve; captions reveal line by line over 1600ms; no aria-live.
 * - Reduced motion: a still poster, nothing auto-advances, video never mounts.
 */
export default function HeroCarousel({ slides }: { slides: Slide[] }) {
  const n = slides.length;
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [portrait, setPortrait] = useState(false);
  const root = useRef<HTMLElement>(null);
  const captions = useRef<(HTMLParagraphElement | null)[]>([]);
  const splits = useRef<Record<number, { revert: () => void }>>({});
  const videos = useRef<Record<number, HTMLVideoElement | null>>({});

  const next = (active + 1) % n;
  const running = !userPaused && !offscreen && !tabHidden && !reduce;

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // Chosen once so orientation changes never restart videos (spec 13).
    setPortrait(window.matchMedia("(max-width: 767px)").matches);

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

  // Play only the active clip, and only while running.
  useEffect(() => {
    for (const [i, v] of Object.entries(videos.current)) {
      if (!v) continue;
      if (Number(i) === active && running) void v.play().catch(() => {});
      else v.pause();
    }
  }, [active, running, videoReady]);

  // Caption: reveal by line over 1600ms whenever a slide becomes active.
  useEffect(() => {
    const el = captions.current[active];
    if (!el) return;
    if (reduce) {
      el.style.visibility = "visible";
      return;
    }
    let cancelled = false;
    void (async () => {
      const { gsap, SplitText } = await loadGsap();
      await document.fonts.ready;
      if (cancelled) return;
      // Arm first (lines start hidden), then wait for the preloader/veil, then play. On a first visit the
      // caption is painted under the preloader, which keeps LCP honest, and nothing flashes when it lifts.
      splits.current[active]?.revert();
      // aria: "none": SplitText would otherwise put an aria-label on this <p>, which is invalid ARIA.
      const split = SplitText.create(el, { type: "lines", mask: "lines", aria: "none" });
      splits.current[active] = split;
      gsap.set(el, { autoAlpha: 1 });
      const tw = gsap.from(split.lines, { y: 40, autoAlpha: 0, duration: 1.6, stagger: 0.11, ease: "power4.out", paused: true });
      await whenClear();
      if (!cancelled) tw.play();
      else tw.kill();
    })();
    return () => {
      cancelled = true;
    };
  }, [active, reduce]);

  useEffect(() => {
    const s = splits.current;
    return () => Object.values(s).forEach((x) => x.revert());
  }, []);

  const go = useCallback((i: number) => setActive(((i % n) + n) % n), [n]);

  const showVideo = (i: number) => videoReady && !reduce && (i === active || i === next);
  // Only the active and next slides are ever rendered/loaded; earlier ones stay mounted for the fade-out.
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0, 1]));
  useEffect(() => {
    setSeen((s) => (s.has(active) && s.has(next) ? s : new Set([...s, active, next])));
  }, [active, next]);

  return (
    <section
      ref={root}
      className={`surface-dark relative h-svh min-h-[560px] w-full overflow-hidden ${running ? "" : "paused"}`}
      aria-roledescription="carousel"
      aria-label="Featured spaces"
    >
      <h1 className="sr-only-x">Aarna Architects: Divine through Design</h1>

      {slides.map((s, i) => (
        <div
          key={i}
          aria-hidden={i !== active}
          className="absolute inset-0 transition-opacity duration-[2400ms] ease-[var(--ease-inout)]"
          style={{ opacity: i === active ? 1 : 0 }}
        >
          {seen.has(i) && (
            <>
              <Media media={s.media} className="h-full w-full" priority={i === 0} sizes="100vw" label={false} />
              {s.media.kind === "video" && showVideo(i) && (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="absolute inset-0 h-full w-full object-cover"
                  onPlay={() => i === active && track("video_play", { location: "hero" })}
                >
                  {!portrait && s.media.webm && <source src={s.media.webm} type="video/webm" />}
                  <source src={portrait && s.media.portraitMp4 ? s.media.portraitMp4 : s.media.mp4} type="video/mp4" />
                </video>
              )}
            </>
          )}
        </div>
      ))}

      {/* 30% dark scrim for caption legibility */}
      <div aria-hidden="true" className="absolute inset-0 bg-forest-950/40" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-forest-950/70 to-transparent" />

      <div className="container-x absolute inset-0 flex items-center justify-center text-center">
        <div className="relative w-full max-w-[min(92vw,30ch)] md:max-w-[34ch]">
          <div className="grid">
            {slides.map((s, i) => (
              <div
                key={i}
                aria-hidden={i !== active}
                className="[grid-area:1/1] flex items-center justify-center transition-opacity duration-[1200ms]"
                style={{ opacity: i === active ? 1 : 0 }}
              >
                <p
                  ref={(el) => {
                    captions.current[i] = el;
                  }}
                  data-hero-caption
                  className="font-display text-[clamp(2.25rem,5.8vw,5rem)] font-light leading-[1.06] text-bone-50 [text-shadow:0_2px_40px_rgba(11,26,20,0.55)]"
                >
                  {s.caption}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom-left: pause + segmented progress */}
      <div className="container-x absolute inset-x-0 bottom-8 flex items-end justify-between gap-6 md:bottom-10">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setUserPaused((p) => !p)}
            aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
            className="label inline-flex h-11 min-w-11 items-center justify-center border border-bone-50/40 px-3 transition-colors duration-[600ms] hover:bg-bone-50 hover:text-forest-950"
          >
            {userPaused ? "Play" : "Pause"}
          </button>
          <div className="flex items-center gap-2" role="group" aria-label="Choose slide">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show slide ${i + 1} of ${n}`}
                aria-current={i === active}
                className="group/seg flex h-11 w-8 items-center md:w-12"
              >
                <span className="relative block h-px w-full bg-bone-50/30">
                  <span
                    key={i === active ? `a${active}` : `s${i}`}
                    className="absolute inset-y-0 left-0 block bg-brass-400"
                    style={
                      i < active
                        ? { width: "100%" }
                        : i === active
                          ? {
                              width: "100%",
                              transformOrigin: "left",
                              animation: reduce ? "none" : `hero-fill ${SLIDE_MS}ms linear forwards`,
                              animationPlayState: running ? "running" : "paused",
                              transform: reduce ? "none" : undefined,
                            }
                          : { width: "0%" }
                    }
                    onAnimationEnd={() => {
                      if (i === active && !reduce) go(active + 1);
                    }}
                  />
                </span>
              </button>
            ))}
          </div>
          <span className="label whitespace-nowrap tabular-nums text-bone-50/80" aria-hidden="true">
            {String(active + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
        </div>

        <button
          type="button"
          className="label hidden flex-col items-center gap-3 text-bone-50/80 md:flex"
          onClick={() => document.getElementById("statement")?.scrollIntoView({ behavior: "smooth" })}
          aria-label="Scroll to content"
        >
          Scroll
          <span aria-hidden="true" className="scroll-cue block h-12 w-px bg-bone-50/30" />
        </button>
      </div>
    </section>
  );
}
