"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { scrollToTop } from "@/lib/lenis-ref";
import { EASE, prefersReducedMotion, setVeil, waitForReady } from "@/lib/motion";

/**
 * Canopy veil (spec 5.5, CLAUDE.md decision 1). The App Router has no route-exit hook, so navigation
 * is driven from here: veil rises 900ms -> mark + hairline 400ms -> router.push -> wait for the
 * pathname change AND the new page's ready signal -> scroll 0 -> veil lifts 1000ms -> hero reveal.
 * View Transitions are used ONLY for project card -> hero, never together with the veil.
 */
type GoOptions = { viewTransition?: boolean; source?: Element | null };
type Ctx = { go: (href: string, opts?: GoOptions) => void };

const TransitionCtx = createContext<Ctx>({ go: () => {} });
export const useTransitions = () => useContext(TransitionCtx);


export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const veil = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const popped = useRef(false);
  const waiters = useRef<Array<{ path: string; resolve: () => void }>>([]);

  useEffect(() => {
    for (const w of waiters.current.filter((x) => x.path === pathname)) w.resolve();
    waiters.current = waiters.current.filter((x) => x.path !== pathname);

    // Browser back/forward: plain 600ms fade-in of the new page. Never blocks popstate.
    if (popped.current) {
      popped.current = false;
      document.getElementById("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: EASE.soft });
    }
  }, [pathname]);

  useEffect(() => {
    const onPop = () => {
      if (!busy.current) popped.current = true;
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const waitForPath = useCallback(
    (path: string) =>
      new Promise<void>((resolve) => {
        if (window.location.pathname === path) return resolve();
        const t = window.setTimeout(resolve, 5000);
        waiters.current.push({
          path,
          resolve: () => {
            window.clearTimeout(t);
            resolve();
          },
        });
      }),
    [],
  );

  const swap = useCallback(
    async (href: string, path: string) => {
      router.push(href);
      await waitForPath(path);
      await waitForReady(path);
      scrollToTop();
    },
    [router, waitForPath],
  );

  const fade = useCallback(
    async (href: string, path: string, ms: number) => {
      const v = veil.current;
      if (!v) return swap(href, path);
      setVeil("covered");
      v.style.transition = "none"; // a plain fade: no clip-path wipe (reduced-motion CSS would otherwise animate it)
      v.style.visibility = "visible";
      v.style.pointerEvents = "auto";
      v.style.clipPath = "inset(0)";
      await v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms, easing: EASE.soft, fill: "forwards" }).finished;
      await swap(href, path);
      setVeil("clear");
      await v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: EASE.soft, fill: "forwards" }).finished;
      v.getAnimations().forEach((a) => a.cancel());
      v.style.visibility = "hidden";
      v.style.pointerEvents = "none";
      v.style.clipPath = "inset(100% 0 0 0)";
    },
    [swap],
  );

  const canopy = useCallback(
    async (href: string, path: string) => {
      const v = veil.current;
      const m = mark.current;
      const l = line.current;
      const main = document.getElementById("main");
      if (!v || !m || !l) return swap(href, path);

      setVeil("covered");
      v.style.visibility = "visible";
      v.style.pointerEvents = "auto";

      // 1. Veil rises from the bottom (900ms); the current page shifts up 8% and dims.
      const shift = main?.animate(
        [
          { transform: "translateY(0)", opacity: 1 },
          { transform: "translateY(-8%)", opacity: 0.55 },
        ],
        { duration: 900, easing: EASE.inout, fill: "forwards" },
      );
      await v.animate([{ clipPath: "inset(100% 0 0 0)" }, { clipPath: "inset(0)" }], {
        duration: 900,
        easing: EASE.inout,
        fill: "forwards",
      }).finished;

      // 2. Mark + hairline progress (400ms).
      m.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: EASE.out, fill: "forwards" });
      await l.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
        duration: 400,
        easing: EASE.inout,
        fill: "forwards",
      }).finished;

      // 3. Swap route while covered, then reset scroll.
      await swap(href, path);
      shift?.cancel();

      // 4. Lift (1000ms). The hero reveal starts as the veil begins to lift.
      setVeil("clear");
      m.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: EASE.out, fill: "forwards" });
      await v.animate([{ clipPath: "inset(0)" }, { clipPath: "inset(0 0 100% 0)" }], {
        duration: 1000,
        easing: EASE.inout,
        fill: "forwards",
      }).finished;

      for (const el of [v, m, l]) el.getAnimations().forEach((a) => a.cancel());
      v.style.visibility = "hidden";
      v.style.pointerEvents = "none";
    },
    [swap],
  );

  const viewTransition = useCallback(
    async (href: string, path: string, source?: Element | null) => {
      const target = source?.querySelector<HTMLElement>("[data-vt-image]") ?? null;
      if (target) target.style.viewTransitionName = "project-hero";
      try {
        const vt = (
          document as Document & { startViewTransition: (cb: () => Promise<void>) => { finished: Promise<void> } }
        ).startViewTransition(() => swap(href, path));
        await vt.finished.catch(() => {});
      } finally {
        if (target) target.style.viewTransitionName = "";
      }
    },
    [swap],
  );

  const go = useCallback(
    (href: string, opts?: GoOptions) => {
      if (busy.current) return;
      const url = new URL(href, window.location.href);
      if (url.origin !== window.location.origin) {
        window.location.href = href;
        return;
      }
      if (url.pathname === window.location.pathname) {
        if (url.hash) document.querySelector(url.hash)?.scrollIntoView({ behavior: "smooth" });
        else if (url.search !== window.location.search) router.push(href);
        return;
      }
      busy.current = true;
      const path = url.pathname;
      const run = async () => {
        if (prefersReducedMotion()) return fade(href, path, 300);
        if (opts?.viewTransition) {
          if ("startViewTransition" in document) return viewTransition(href, path, opts.source);
          return fade(href, path, 600); // no View Transitions API: 600ms cross-fade (spec 5.5.6)
        }
        return canopy(href, path);
      };
      run()
        .catch((e) => {
          // Never strand the visitor behind a veil: fall back to a plain navigation.
          console.error("[transition] failed, navigating directly", e);
          router.push(href);
        })
        .finally(() => {
          busy.current = false;
          setVeil("clear");
        });
    },
    [canopy, fade, router, viewTransition],
  );

  const value = useMemo(() => ({ go }), [go]);

  return (
    <TransitionCtx.Provider value={value}>
      {children}
      <div
        ref={veil}
        aria-hidden="true"
        className="surface-dark-2 fixed inset-0 z-[90] flex items-center justify-center"
        style={{ visibility: "hidden", pointerEvents: "none", clipPath: "inset(100% 0 0 0)" }}
      >
        <div className="flex flex-col items-center">
          <div ref={mark} className="label tracking-[0.4em] text-bone-50" style={{ opacity: 0 }}>
            AARNA
          </div>
          <div className="mt-5 h-px w-28 bg-brass-400/30">
            <div ref={line} className="h-full origin-left bg-brass-400" style={{ transform: "scaleX(0)" }} />
          </div>
        </div>
      </div>
    </TransitionCtx.Provider>
  );
}

