/** Shared motion helpers. Client-side only; GSAP is always dynamically imported. */

export const EASE = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inout: "cubic-bezier(0.65, 0, 0.35, 1)",
  soft: "cubic-bezier(0.4, 0, 0.2, 1)",
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Resolves once no veil/preloader covers the page (immediately if none is up). */
export function whenClear(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === "undefined" || document.documentElement.dataset.veil !== "covered") return resolve();
    const done = () => {
      window.removeEventListener("aarna:veil-clear", done);
      resolve();
    };
    window.addEventListener("aarna:veil-clear", done);
    window.setTimeout(done, 9000); // safety net so content can never stay hidden
  });
}

export function setVeil(state: "covered" | "clear") {
  document.documentElement.dataset.veil = state;
  if (state === "clear") window.dispatchEvent(new Event("aarna:veil-clear"));
}

/** The new page calls this once its content is mounted and fonts are ready. */
export function signalReady(path: string) {
  (window as unknown as { __aarnaReady?: string }).__aarnaReady = path;
  window.dispatchEvent(new CustomEvent("aarna:page-ready", { detail: path }));
}

export function waitForReady(path: string, timeout = 3000): Promise<void> {
  return new Promise((resolve) => {
    const w = window as unknown as { __aarnaReady?: string };
    if (w.__aarnaReady === path) return resolve();
    const done = () => {
      window.removeEventListener("aarna:page-ready", onReady);
      window.clearTimeout(t);
      resolve();
    };
    const onReady = (e: Event) => {
      if ((e as CustomEvent<string>).detail === path) done();
    };
    const t = window.setTimeout(done, timeout);
    window.addEventListener("aarna:page-ready", onReady);
  });
}

export async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("gsap/SplitText"),
  ]);
  gsap.registerPlugin(ScrollTrigger, SplitText);
  return { gsap, ScrollTrigger, SplitText };
}

/** Plausible custom events (spec 11). No-op when analytics is not configured. */
export function track(event: string, props?: Record<string, string | number | boolean>) {
  const p = (window as unknown as { plausible?: (e: string, o?: { props: typeof props }) => void }).plausible;
  p?.(event, props ? { props } : undefined);
}
