"use client";

import { useEffect, useState } from "react";
import { navItems } from "./nav";

const NAV_EVENT = "dashboard:navigate";
// After a nav click, trust the click (not the scroll position) until the scroll settles.
let clickLockUntil = 0;

/** Which dashboard section is in view (for highlighting the nav). */
export function useActiveSection() {
  const [active, setActive] = useState("overview");

  useEffect(() => {
    const update = () => {
      if (Date.now() < clickLockUntil) return;
      if (window.scrollY < 40) {
        setActive("overview");
        return;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setActive(navItems[navItems.length - 1].id);
        return;
      }
      // The lowest section that has reached the top third of the screen.
      // Sections side by side share a top; the first one in the nav wins.
      const line = window.innerHeight * 0.35;
      let current = "overview";
      let currentTop = -Infinity;
      for (const item of navItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const top = el.getBoundingClientRect().top;
        if (top <= line && top > currentTop + 1) {
          current = item.id;
          currentTop = top;
        }
      }
      setActive(current);
    };
    const onNavigate = (e: Event) => setActive((e as CustomEvent<string>).detail);

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    window.addEventListener(NAV_EVENT, onNavigate);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener(NAV_EVENT, onNavigate);
    };
  }, []);

  return active;
}

export function scrollToSection(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  e.preventDefault();
  clickLockUntil = Date.now() + 1200;
  window.dispatchEvent(new CustomEvent(NAV_EVENT, { detail: id }));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (id === "overview") window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  else target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}
