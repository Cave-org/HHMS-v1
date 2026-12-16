"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const links = [
  { id: "rooms", label: "Rooms" },
  { id: "how", label: "How it works" },
  { id: "stories", label: "Stories" },
  { id: "faq", label: "FAQs" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);

  // Soft shadow once the page scrolls
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view
  useEffect(() => {
    const update = () => {
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) {
        setActive(links[links.length - 1].id);
        return;
      }
      const line = window.innerHeight * 0.4;
      let current: string | null = null;
      for (const l of links) {
        const el = document.getElementById(l.id);
        if (el && el.getBoundingClientRect().top <= line) current = l.id;
      }
      setActive(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // In-page links: close the menu first, then scroll once the layout has settled.
  // Off the home page (e.g. on /login) the link navigates normally.
  function goTo(e: React.MouseEvent<HTMLAnchorElement>, id: string) {
    if (window.location.pathname !== "/") return;
    const target = document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    setOpen(false);
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      history.replaceState(null, "", `#${id}`);
    });
  }

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-40 border-b bg-white/85 backdrop-blur-md transition-[box-shadow,border-color] duration-300 ${
        scrolled
          ? "border-line shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)]"
          : "border-transparent"
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8"
      >
        <Link href="/" aria-label="Harmony home" className="rounded-lg">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <li key={l.id}>
              <Link
                href={`/#${l.id}`}
                onClick={(e) => goTo(e, l.id)}
                aria-current={active === l.id ? "location" : undefined}
                className={`rounded-full px-4 py-2 text-sm transition-colors duration-200 ${
                  active === l.id ? "bg-sky text-ink" : "text-muted hover:bg-mist hover:text-ink"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            href="/login"
            className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
          >
            Log in
          </Link>
          <Link
            href="/#rooms"
            onClick={(e) => goTo(e, "rooms")}
            className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] transition-colors hover:bg-brand-deep"
          >
            Book a room
          </Link>
        </div>

        <button
          type="button"
          className="-mr-2 rounded-lg p-2 text-ink md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      <div
        id="mobile-menu"
        hidden={!open}
        className="animate-fade border-t border-line bg-white px-5 pb-6 md:hidden"
      >
        <ul className="flex flex-col py-2">
          {links.map((l) => (
            <li key={l.id}>
              <Link
                href={`/#${l.id}`}
                onClick={(e) => goTo(e, l.id)}
                className="block border-b border-line py-3.5 text-base text-ink last:border-0"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex gap-2">
          <Link
            href="/login"
            className="flex-1 rounded-full border border-line px-4 py-3 text-center text-sm font-medium"
          >
            Log in
          </Link>
          <Link
            href="/#rooms"
            onClick={(e) => goTo(e, "rooms")}
            className="flex-1 rounded-full bg-brand px-4 py-3 text-center text-sm font-medium text-white"
          >
            Book a room
          </Link>
        </div>
      </div>
    </header>
  );
}
