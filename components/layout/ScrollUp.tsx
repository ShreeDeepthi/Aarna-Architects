"use client";

import { useEffect, useState } from "react";

/** Small tan arrow, bottom right, that appears after scrolling (as on the reference). */
export default function ScrollUp() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const onScroll = () => setOn(window.scrollY > 400);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <button
      type="button"
      className={`scroll-up ${on ? "is-on" : ""}`}
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      tabIndex={on ? 0 : -1}
    >
      <svg width="22" height="26" viewBox="0 0 22 26" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M11 24V3M2 11l9-9 9 9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only-x">Back to top</span>
    </button>
  );
}
