"use client";

import { useLayoutEffect } from "react";
import { navIntent } from "./nav-intent";

/**
 * Placed on the home page. When the visitor arrives through BackHomeLink,
 * start at the top. The browser's own back button is left alone, so it still
 * returns visitors to where they were.
 */
export default function HomeScrollReset() {
  // Layout effect: runs before the restored page is painted, so there is no flash
  useLayoutEffect(() => {
    if (!navIntent.scrollTopOnHome) return;
    navIntent.scrollTopOnHome = false;
    const toTop = () => window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    toTop();
    // Run again after the restored page has finished laying out
    requestAnimationFrame(() => requestAnimationFrame(toTop));
  });

  return null;
}
