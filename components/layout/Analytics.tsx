"use client";

import Script from "next/script";
import { useEffect } from "react";
import { track } from "@/lib/motion";

/** Plausible (the only analytics in the stack). Loads only when NEXT_PUBLIC_PLAUSIBLE_DOMAIN is set. */
export default function Analytics() {
  const domain = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>("a[href^='tel:'], a[href^='mailto:']");
      if (!a) return;
      track(a.href.startsWith("tel:") ? "phone_click" : "email_click");
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  if (!domain) return null;
  return (
    <>
      <Script id="plausible-queue" strategy="afterInteractive">
        {"window.plausible=window.plausible||function(){(window.plausible.q=window.plausible.q||[]).push(arguments)}"}
      </Script>
      <Script defer data-domain={domain} src="https://plausible.io/js/script.js" strategy="afterInteractive" />
    </>
  );
}
