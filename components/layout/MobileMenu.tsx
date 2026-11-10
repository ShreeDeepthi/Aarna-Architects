"use client";

import Link from "@/components/motion/TransitionLink";
import { useEffect, useRef } from "react";
import { nav, site } from "@/lib/site";

const FOCUSABLE = "a[href], button:not([disabled]), [tabindex]:not([tabindex='-1'])";

export default function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const root = document.documentElement;
    root.style.overflow = "hidden";

    const items = () => Array.from(panel.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    const t = window.setTimeout(() => items()[0]?.focus(), 50);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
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
    <div
      ref={panel}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      inert={!open}
      className="surface-dark fixed inset-0 z-[70] flex flex-col overflow-y-auto px-[var(--gutter)] pb-8 pt-[var(--header-h)] lg:hidden"
      style={{
        clipPath: open ? "inset(0 0 0 0)" : "inset(0 0 100% 0)",
        visibility: open ? "visible" : "hidden",
        transition: "clip-path 900ms var(--ease-inout), visibility 900ms",
      }}
    >
      <button
        type="button"
        onClick={onClose}
        className="label absolute right-[var(--gutter)] top-3 flex h-11 min-w-11 items-center justify-center"
      >
        Close
      </button>

      <nav aria-label="Mobile" className="mt-8 flex flex-1 flex-col gap-2">
        {nav.map((item, i) => {
          const delay = `${i * 80 + 200}ms`;
          return (
            <div
              key={item.label}
              style={{
                opacity: open ? 1 : 0,
                transform: open ? "none" : "translateY(24px)",
                transition: `opacity 900ms var(--ease-out) ${delay}, transform 900ms var(--ease-out) ${delay}`,
              }}
            >
              <Link
                href={item.href}
                onClick={onClose}
                className="font-display block py-1 text-[clamp(2.4rem,9vw,3.4rem)] font-light leading-[1.1]"
              >
                {item.label}
              </Link>
              {item.children && (
                <ul className="mb-2 flex flex-wrap gap-x-6 gap-y-1 pl-1">
                  {item.children.map((c) => (
                    <li key={c.href}>
                      <Link href={c.href} onClick={onClose} className="label inline-flex min-h-11 items-center text-sage-300">
                        {c.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </nav>

      <div className="hairline my-6" />
      <div className="label flex flex-col gap-1 text-sage-300">
        <a href={site.phoneHref} className="inline-flex min-h-11 items-center">
          {site.phone}
        </a>
        <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center normal-case tracking-[0.08em]">
          {site.email}
        </a>
        {site.socials.map((s) => (
          <a key={s.href} href={s.href} rel="noopener noreferrer" target="_blank" className="inline-flex min-h-11 items-center">
            {s.label}
          </a>
        ))}
      </div>
    </div>
  );
}
