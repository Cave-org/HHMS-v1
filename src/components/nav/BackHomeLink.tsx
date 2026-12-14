"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { navIntent } from "./nav-intent";

/**
 * Link to the home page that always lands at the top.
 * Next.js keeps the home page alive in the background and can restore it at the
 * wrong scroll position, so we turn its scrolling off and let HomeScrollReset
 * put the page at the top instead.
 */
export default function BackHomeLink({
  className,
  children,
  ariaLabel,
}: {
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <Link
      href="/"
      scroll={false}
      aria-label={ariaLabel}
      className={className}
      onClick={() => {
        navIntent.scrollTopOnHome = true;
      }}
    >
      {children}
    </Link>
  );
}
