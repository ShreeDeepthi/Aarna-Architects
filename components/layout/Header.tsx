"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import Link from "@/components/motion/TransitionLink";
import { nav } from "@/lib/site";
import SidePanel from "./SidePanel";
import Wordmark from "./Wordmark";

function PanelIcon() {
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <circle cx="17" cy="17" r="15.5" />
      <path d="M10.5 12.5h13M10.5 17h13M10.5 21.5h13" strokeLinecap="round" />
    </svg>
  );
}

function NavList({ tone, pathname }: { tone: "dark" | "light"; pathname: string }) {
  const isCurrent = (href: string) => (href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/"));
  const base = tone === "dark" ? "text-white" : "text-ink";
  const active = tone === "dark" ? "text-gold-200" : "text-gold-700";
  return (
    <ul className="flex items-stretch">
      {nav.map((item) => (
        <li key={item.label} className="nav-item relative flex items-center">
          <Link
            href={item.href}
            aria-current={isCurrent(item.href) ? "page" : undefined}
            className={`nav-link h-full hover:text-gold-400 ${isCurrent(item.href) ? active : base}`}
          >
            {item.label}
            {item.children && <span aria-hidden="true">&nbsp;+</span>}
          </Link>
          {item.children && (
            <ul className={`nav-dd ${tone === "dark" ? "bg-slate" : "bg-white shadow-[0_8px_24px_rgba(0,0,0,0.12)]"}`}>
              {item.children.map((c) => (
                <li key={c.href}>
                  <Link
                    href={c.href}
                    className={`block py-2 font-heading text-[15px] font-medium uppercase tracking-[0.32px] hover:text-gold-400 ${tone === "dark" ? "text-white" : "text-ink hover:text-gold-700"}`}
                  >
                    {c.label}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Two bars, as on the reference: a 106px charcoal-grey bar (logo box, centred menu, icon box) at the top of
 * the page, and a white 100px sticky bar with a soft shadow that slides in once you scroll.
 */
export default function Header() {
  const pathname = usePathname();
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      setStuck(window.scrollY > 220);
    };
    update();
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const trigger = (
    <button
      type="button"
      onClick={() => setOpen(true)}
      aria-expanded={open}
      aria-controls="side-panel"
      className="flex h-full w-full items-center justify-center"
    >
      <PanelIcon />
      <span className="sr-only-x">Open menu</span>
    </button>
  );

  return (
    <header>
      {/* Top bar */}
      <div className="on-dark absolute inset-x-0 top-0 z-40 flex h-[var(--header-h)] bg-slate text-white" aria-hidden={stuck || undefined} inert={stuck}>
        <Link href="/" aria-label="Aarna Architects: home" className="flex w-[160px] shrink-0 items-center justify-center border-r border-white/15 nav:w-[202px]">
          <Wordmark />
        </Link>
        <nav aria-label="Primary" className="hidden flex-1 items-stretch justify-center nav:flex">
          <NavList tone="dark" pathname={pathname} />
        </nav>
        <div className="flex-1 nav:hidden" />
        <div className="w-[80px] shrink-0 border-l border-white/15 nav:w-[105px]">{trigger}</div>
      </div>

      {/* Sticky bar */}
      <div
        className={`sticky-bar fixed inset-x-0 top-0 z-50 flex h-[var(--sticky-h)] bg-white text-ink ${stuck ? "is-on" : ""}`}
        aria-hidden={!stuck || undefined}
        inert={!stuck}
      >
        <Link href="/" aria-label="Aarna Architects: home" className="flex w-[160px] shrink-0 items-center justify-center nav:w-[202px]">
          <Wordmark />
        </Link>
        <nav aria-label="Primary (sticky)" className="hidden flex-1 items-stretch justify-center nav:flex">
          <NavList tone="light" pathname={pathname} />
        </nav>
        <div className="flex-1 nav:hidden" />
        <div className="on-dark w-[80px] shrink-0 bg-slate text-white nav:w-[105px]">{trigger}</div>
      </div>

      <SidePanel open={open} onClose={close} />
    </header>
  );
}
