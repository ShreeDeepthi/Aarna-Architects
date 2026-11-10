"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useTransitions } from "./TransitionProvider";

type Props = Omit<ComponentProps<typeof Link>, "href"> & {
  href: string;
  /** Project card -> project hero shared-element transition (the only View Transition use). */
  viewTransition?: boolean;
};

/**
 * next/link keeps prefetch-on-hover and prefetch-on-viewport-entry. Plain clicks are routed through
 * the TransitionProvider; modified clicks, new-tab and external links behave natively.
 */
export default function TransitionLink({ href, viewTransition, onClick, target, children, ...rest }: Props) {
  const { go } = useTransitions();
  const external = /^(https?:)?\/\//.test(href) || href.startsWith("mailto:") || href.startsWith("tel:");

  return (
    <Link
      href={href}
      target={target}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || external) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        if (target && target !== "_self") return;
        e.preventDefault();
        go(href, { viewTransition, source: e.currentTarget });
      }}
    >
      {children}
    </Link>
  );
}
