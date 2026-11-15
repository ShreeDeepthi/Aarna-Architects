"use client";

import { useEffect, useRef } from "react";
import Link from "@/components/motion/TransitionLink";
import { nav, site } from "@/lib/site";
import Wordmark from "./Wordmark";

const FOCUSABLE = "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])";

/** Slide-in panel from the right (menu on small screens, contact details everywhere). Focus is trapped. */
export default function SidePanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const items = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    const t = window.setTimeout(() => items()[0]?.focus(), 60);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key !== "Tab") return;
      const list = items();
      const first = list[0];
      const last = list[list.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", onKey);
      root.style.overflow = "";
      previous?.focus();
    };
  }, [open, onClose]);

  return (
    <>
      <div className={`panel-veil ${open ? "is-open" : ""}`} onClick={onClose} aria-hidden="true" />
      <div
        ref={panel}
        id="side-panel"
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
        className={`panel on-dark overflow-y-auto bg-charcoal px-8 pb-10 pt-8 text-white ${open ? "is-open" : ""}`}
      >
        <div className="flex items-center justify-between">
          <Wordmark />
          <button type="button" onClick={onClose} className="flex h-11 w-11 items-center justify-center border border-white/30 text-xl leading-none hover:bg-white hover:text-ink">
            <span aria-hidden="true">×</span>
            <span className="sr-only-x">Close menu</span>
          </button>
        </div>

        <nav aria-label="Menu" className="mt-10 nav:hidden">
          <ul className="divide-y divide-white/10">
            {nav.map((item) => (
              <li key={item.label} className="py-3">
                <Link href={item.href} onClick={onClose} className="font-heading text-[17px] font-medium uppercase tracking-[0.32px] hover:text-gold-400">
                  {item.label}
                </Link>
                {item.children && (
                  <ul className="mt-1 pl-4">
                    {item.children.map((c) => (
                      <li key={c.href}>
                        <Link href={c.href} onClick={onClose} className="block py-1 text-[15px] text-gray-300 hover:text-gold-400">
                          {c.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="mt-10 nav:mt-14">
          <h2 className="font-heading text-[22px] text-white">Contact</h2>
          <address className="mt-4 not-italic text-gray-300">
            {site.address.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </address>
          <p className="mt-4">
            <a className="text-gold-200 hover:text-white" href={site.phoneHref}>
              {site.phone}
            </a>
          </p>
          <p>
            <a className="break-all text-gold-200 hover:text-white" href={`mailto:${site.email}`}>
              {site.email}
            </a>
          </p>
        </div>
      </div>
    </>
  );
}
