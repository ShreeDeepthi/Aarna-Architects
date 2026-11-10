"use client";

import Link from "@/components/motion/TransitionLink";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { nav } from "@/lib/site";
import MobileMenu from "./MobileMenu";
import Wordmark from "./Wordmark";

export default function Header() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [menu, setMenu] = useState(false);
  const close = useCallback(() => setMenu(false), []);

  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setSolid(y > 80);
      if (y > 160 && y > last + 4) setHidden(true);
      else if (y < last - 4 || y <= 80) setHidden(false);
      last = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => setMenu(false), [pathname]);

  const isCurrent = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 h-[var(--header-h)] ${solid ? "surface-light backdrop-blur-md" : "text-bone-50"}`}
        style={{
          background: solid ? "color-mix(in srgb, var(--bone-50) 88%, transparent)" : "transparent",
          transform: hidden && !menu ? "translateY(-100%)" : "none",
          transition:
            "transform 600ms var(--ease-soft), background-color 600ms var(--ease-soft), color 600ms var(--ease-soft)",
        }}
      >
        <div className="container-x flex h-full items-center justify-between">
          <Link href="/" aria-label="Aarna Architects: home" className="inline-flex min-h-11 items-center">
            <Wordmark />
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center gap-9">
              {nav.map((item) => (
                <li key={item.label} className="group relative">
                  <Link
                    href={item.href}
                    aria-current={isCurrent(item.href) ? "page" : undefined}
                    className="label link-draw inline-flex min-h-11 items-center"
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <ul className="surface-dark invisible absolute left-1/2 top-full min-w-48 -translate-x-1/2 translate-y-3 p-2 opacity-0 transition-[opacity,transform,visibility] duration-[400ms] ease-[var(--ease-out)] group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="label block px-4 py-3 text-bone-50 hover:text-brass-400">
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

          <button
            type="button"
            className="label inline-flex h-11 min-w-11 items-center justify-center lg:hidden"
            aria-expanded={menu}
            aria-controls="mobile-menu"
            onClick={() => setMenu(true)}
          >
            Menu
          </button>
        </div>
      </header>
      <MobileMenu open={menu} onClose={close} />
    </>
  );
}
