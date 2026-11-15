"use client";

import { useEffect } from "react";
import { prefersReducedMotion, setFade } from "@/lib/motion";

/**
 * The white cover that fades away when a page first loads (the reference site's entrance). The cover
 * is in the server HTML and switched on before first paint by an inline script, so there is no flash.
 */
export default function PageFade() {
  useEffect(() => {
    const d = document.documentElement;
    if (d.dataset.fade !== "load") return;
    if (prefersReducedMotion()) {
      setFade(null);
      return;
    }
    let done = false;
    const clear = () => {
      if (done) return;
      done = true;
      setFade(null);
    };
    const settle = () => void document.fonts.ready.then(() => window.setTimeout(clear, 250));
    if (document.readyState === "complete") settle();
    else window.addEventListener("load", settle, { once: true });
    const max = window.setTimeout(clear, 2500);
    return () => window.clearTimeout(max);
  }, []);

  return <div id="page-fade" aria-hidden="true" />;
}
