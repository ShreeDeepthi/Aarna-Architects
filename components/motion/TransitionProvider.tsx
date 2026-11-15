"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { prefersReducedMotion, setFade, waitForReady } from "@/lib/motion";

/**
 * Page transitions, matching the reference site: the page fades out to white (0.4s), the route
 * swaps while covered, then the new page fades in from white (0.8s). Reduced motion: a plain 300ms
 * fade. Back/forward: the new page fades in over 600ms and popstate is never blocked.
 * The App Router has no route-exit hook, so navigation is driven from here.
 */
type Ctx = { go: (href: string) => void };

const TransitionCtx = createContext<Ctx>({ go: () => {} });
export const useTransitions = () => useContext(TransitionCtx);

const sleep = (ms: number) => new Promise<void>((r) => window.setTimeout(r, ms));

export default function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const busy = useRef(false);
  const popped = useRef(false);
  const waiters = useRef<Array<{ path: string; resolve: () => void }>>([]);

  useEffect(() => {
    for (const w of waiters.current.filter((x) => x.path === pathname)) w.resolve();
    waiters.current = waiters.current.filter((x) => x.path !== pathname);

    if (popped.current) {
      popped.current = false;
      document.getElementById("main")?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: "ease" });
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

  const go = useCallback(
    (href: string) => {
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
      const reduce = prefersReducedMotion();
      void (async () => {
        try {
          setFade("out");
          await sleep(reduce ? 300 : 400);
          router.push(href);
          await waitForPath(url.pathname);
          await waitForReady(url.pathname);
          window.scrollTo(0, 0);
          setFade(null); // CSS fades the new page in (0.8s)
        } catch (e) {
          // Never strand the visitor behind the cover: fall back to a plain navigation.
          console.error("[transition] failed, navigating directly", e);
          setFade(null);
          router.push(href);
        } finally {
          busy.current = false;
        }
      })();
    },
    [router, waitForPath],
  );

  const value = useMemo(() => ({ go }), [go]);
  return <TransitionCtx.Provider value={value}>{children}</TransitionCtx.Provider>;
}
