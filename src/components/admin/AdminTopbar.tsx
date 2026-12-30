"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronsUpDown, LogOut } from "lucide-react";
import BackHomeLink from "@/components/nav/BackHomeLink";
import LogoutButton from "@/components/nav/LogoutButton";
import { Brand } from "@/components/dashboard/Sidebar";
import AdminActivePage from "./AdminActivePage";
import AdminSearch from "./AdminSearch";
import { useAdmin } from "./AdminStore";

const popover =
  "animate-rise absolute right-0 mt-2 overflow-hidden rounded-2xl bg-white shadow-[0_0_0_1px_rgb(23_23_23/0.06),0_12px_32px_-12px_rgb(0_0_0/0.18)]";

export default function AdminTopbar() {
  const { data, clearSession } = useAdmin();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const office = data?.hall.office;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-canvas-line bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-10">
        <BackHomeLink ariaLabel="Harmony home" className="rounded-lg lg:hidden">
          <Brand />
        </BackHomeLink>
        <nav aria-label="Breadcrumb" className="hidden text-sm font-medium text-neutral-500 lg:block">
          <AdminActivePage>
            {(current) =>
              !current ? null : current.href === "/admin" ? (
                <span className="text-neutral-950">Hall office</span>
              ) : (
                <>
                  <Link href="/admin" className="transition-colors hover:text-neutral-950">
                    Hall office
                  </Link>
                  <span className="px-2 text-neutral-300">/</span>
                  <span className="text-neutral-950" aria-current="page">
                    {current.label}
                  </span>
                </>
              )
            }
          </AdminActivePage>
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
        <AdminSearch />
        <div ref={ref} className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-haspopup="true"
            className="flex items-center gap-2.5 rounded-lg p-1 transition-colors hover:bg-neutral-100 sm:pr-2.5"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-ocean text-xs font-semibold text-white">
              HO
            </span>
            <span className="hidden text-left sm:block">
              <span className="block text-sm font-medium leading-tight">{office?.warden ?? "\u00a0"}</span>
              <span className="block text-xs leading-tight text-neutral-500">Hall office</span>
            </span>
            <ChevronsUpDown size={14} className="hidden text-neutral-400 sm:block" aria-hidden="true" />
          </button>
          {open && (
            <div className={`${popover} w-64 p-1.5`}>
              <div className="px-2.5 py-2">
                <p className="text-sm font-medium">{office?.name}</p>
                <p className="text-xs text-neutral-500">{office?.email}</p>
              </div>
              <div className="my-1 h-px bg-neutral-100" />
              <LogoutButton
                onLoggedOut={() => {
                  setOpen(false);
                  clearSession();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm text-neutral-950 transition-colors hover:bg-neutral-100 disabled:opacity-60"
              >
                <LogOut size={16} aria-hidden="true" />
                Log out
              </LogoutButton>
            </div>
          )}
        </div>
        </div>
      </div>
    </header>
  );
}
