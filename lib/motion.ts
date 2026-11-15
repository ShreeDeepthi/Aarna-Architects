/** Shared motion helpers. Client-side only. */

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * The page-fade cover is up while html[data-fade] is set ("load" on first paint, "out" during a
 * navigation). Reveals and slide captions wait for it to clear so nothing plays unseen.
 */
export function setFade(v: "load" | "out" | null) {
  const d = document.documentElement;
  if (v) d.dataset.fade = v;
  else {
    delete d.dataset.fade;
    window.dispatchEvent(new Event("aarna:fade-clear"));
  }
}

export function whenClear(): Promise<void> {
  return new Promise((resolve) => {
    if (typeof document === "undefined" || !document.documentElement.dataset.fade) return resolve();
    const done = () => {
      window.removeEventListener("aarna:fade-clear", done);
      resolve();
    };
    window.addEventListener("aarna:fade-clear", done);
    window.setTimeout(done, 6000); // safety net so content can never stay hidden
  });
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

/** Plausible custom events (spec 11). No-op when analytics is not configured. */
export function track(event: string, props?: Record<string, string | number | boolean>) {
  const p = (window as unknown as { plausible?: (e: string, o?: { props: typeof props }) => void }).plausible;
  p?.(event, props ? { props } : undefined);
}
