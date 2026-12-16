"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Thin progress bar at the top of the screen while a new page loads.
 * It starts when a link to another page is clicked and finishes once the
 * new page is showing. The bar is drawn with direct style changes, so it
 * never re-renders the page.
 */
export default function NavProgress() {
  const bar = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const safety = useRef<ReturnType<typeof setTimeout> | null>(null);
  const active = useRef(false);

  function finish() {
    const el = bar.current;
    if (!el || !active.current) return;
    active.current = false;
    if (safety.current) clearTimeout(safety.current);
    el.style.transition = "width 200ms ease-out, opacity 300ms ease 200ms";
    el.style.width = "100%";
    el.style.opacity = "0";
  }

  useEffect(() => {
    function start() {
      const el = bar.current;
      if (!el) return;
      active.current = true;
      el.style.transition = "none";
      el.style.width = "0%";
      el.style.opacity = "1";
      void el.offsetWidth; // restart the animation from zero
      el.style.transition = "width 8s cubic-bezier(0.1, 0.7, 0.1, 1)";
      el.style.width = "85%";
      if (safety.current) clearTimeout(safety.current);
      safety.current = setTimeout(finish, 10000);
    }

    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return; // same page, e.g. #faq
      start();
    }

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  // The new page is showing: complete the bar
  useEffect(() => {
    finish();
  }, [pathname]);

  return (
    <div
      ref={bar}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-[100] h-[3px] rounded-r-full bg-ocean shadow-[0_0_8px_rgb(54_116_181/0.5)]"
      style={{ width: "0%", opacity: 0 }}
    />
  );
}
