"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, ChevronsUpDown, LogOut, User } from "lucide-react";
import BackHomeLink from "@/components/nav/BackHomeLink";
import { Brand } from "./Sidebar";
import { useCurrentNav } from "./nav";
import { useDashboard } from "./DashboardStore";
import { student, room } from "./data";

/** Closes a popover when clicking outside it or pressing Escape. */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

const popover =
  "animate-rise absolute right-0 mt-2 overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgb(23_23_23/0.06),0_12px_32px_-12px_rgb(0_0_0/0.18)]";

export default function Topbar() {
  const { notices, unreadCount, markNoticeRead, markAllNoticesRead } = useDashboard();
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const bellRef = useDismiss(bellOpen, () => setBellOpen(false));
  const menuRef = useDismiss(menuOpen, () => setMenuOpen(false));
  const current = useCurrentNav();

  return (
    <header className="sticky top-0 z-20 border-b border-neutral-200 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-10">
        <BackHomeLink ariaLabel="Harmony home" className="rounded-lg lg:hidden">
          <Brand />
        </BackHomeLink>
        <nav aria-label="Breadcrumb" className="hidden text-sm font-medium text-neutral-500 lg:block">
          {current.href === "/dashboard" ? (
            <span className="text-neutral-950">Overview</span>
          ) : (
            <>
              <Link href="/dashboard" className="transition-colors hover:text-neutral-950">
                Overview
              </Link>
              <span className="px-2 text-neutral-300">/</span>
              <span className="text-neutral-950" aria-current="page">
                {current.label}
              </span>
            </>
          )}
        </nav>

        <div className="flex items-center gap-1.5">
          {/* Notifications */}
          <div ref={bellRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setBellOpen((v) => !v);
                setMenuOpen(false);
              }}
              aria-expanded={bellOpen}
              aria-haspopup="true"
              aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl text-neutral-700 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
            >
              <Bell size={16} />
              {unreadCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-ocean ring-2 ring-white" />
              )}
            </button>
            {bellOpen && (
              <div className={`${popover} w-[min(88vw,340px)]`}>
                <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
                  <p className="text-sm font-medium">Notifications</p>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNoticesRead}
                      className="rounded-md px-2 py-1 text-xs font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
                    >
                      Mark all as read
                    </button>
                  )}
                </div>
                <ul className="max-h-80 overflow-y-auto p-1.5">
                  {notices.map((n) => (
                    <li key={n.id}>
                      <button
                        type="button"
                        onClick={() => markNoticeRead(n.id)}
                        className="flex w-full gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-neutral-100"
                      >
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.unread ? "bg-ocean" : "bg-transparent"}`}
                          aria-hidden="true"
                        />
                        <span className="min-w-0">
                          <span className={`block text-sm ${n.unread ? "font-medium text-neutral-950" : "text-neutral-500"}`}>
                            {n.title}
                            {n.unread && <span className="sr-only"> (unread)</span>}
                          </span>
                          <span className="mt-0.5 block text-xs text-neutral-500">{n.date}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="border-t border-neutral-100 p-1.5">
                  <Link
                    href="/dashboard/notices"
                    onClick={() => setBellOpen(false)}
                    className="flex h-9 items-center justify-center rounded-xl text-sm font-medium text-ocean transition-colors hover:bg-ocean/8"
                  >
                    View all notices
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* Account */}
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setMenuOpen((v) => !v);
                setBellOpen(false);
              }}
              aria-expanded={menuOpen}
              aria-haspopup="true"
              className="flex items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-neutral-100 sm:pr-2.5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-aqua/50 text-xs font-semibold text-ocean-ink">
                {student.initials}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-sm font-medium leading-tight">
                  {student.fullName.split(" ").slice(0, 2).join(" ")}
                </span>
                <span className="block text-xs leading-tight text-neutral-500">Room {room.id}</span>
              </span>
              <ChevronsUpDown size={14} className="hidden text-neutral-400 sm:block" aria-hidden="true" />
            </button>
            {menuOpen && (
              <div className={`${popover} w-60 p-1.5`}>
                <div className="px-2.5 py-2">
                  <p className="text-sm font-medium">{student.fullName}</p>
                  <p className="text-xs text-neutral-500">{student.email}</p>
                </div>
                <div className="my-1 h-px bg-neutral-100" />
                <button
                  type="button"
                  disabled
                  className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-neutral-400"
                >
                  <User size={16} aria-hidden="true" />
                  Profile
                  <span className="ml-auto rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-500">
                    Soon
                  </span>
                </button>
                <BackHomeLink className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-neutral-950 transition-colors hover:bg-neutral-100">
                  <LogOut size={16} aria-hidden="true" />
                  Log out
                </BackHomeLink>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
