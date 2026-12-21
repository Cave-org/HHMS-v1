"use client";

import Link from "next/link";
import { LogOut, Users } from "lucide-react";
import BackHomeLink from "@/components/nav/BackHomeLink";
import LogoutButton from "@/components/nav/LogoutButton";
import { Brand } from "@/components/dashboard/Sidebar";
import AdminActivePage from "./AdminActivePage";
import { useAdmin } from "./AdminStore";
import { adminNav } from "./nav";

const linkBase = "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors [&_svg]:size-4";

export default function AdminSidebar() {
  const { data, counts, clearSession } = useAdmin();
  const pct = counts.bedsInService ? Math.round((counts.bedsTaken / counts.bedsInService) * 100) : 0;

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-neutral-200 bg-white px-4 py-5 lg:flex">
      <BackHomeLink ariaLabel="Harmony home" className="mx-2 flex h-10 items-center rounded-lg">
        <Brand />
      </BackHomeLink>

      <p className="mx-3 mt-8 text-xs font-medium text-neutral-500">Hall office</p>
      <nav aria-label="Hall office" className="mt-2">
        <AdminActivePage>
          {(current) => (
            <ul className="space-y-1">
              {adminNav.map(({ href, label, icon: Icon, badge }) => {
                const isActive = current?.href === href;
                const count = badge ? counts[badge] : 0;
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={isActive ? "page" : undefined}
                      className={`${linkBase} ${
                        isActive ? "bg-ocean/10 text-ocean" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                      }`}
                    >
                      <Icon aria-hidden="true" />
                      {label}
                      {count > 0 && (
                        <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-ocean px-1.5 text-[11px] font-semibold text-white tabular-nums">
                          {count}
                          <span className="sr-only"> need attention</span>
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </AdminActivePage>
      </nav>

      <div className="mt-auto rounded-2xl border border-ocean/15 bg-aqua/25 p-4">
        {data ? (
          <>
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-ocean-ink">Beds taken</p>
              <p className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-medium text-ocean tabular-nums">{pct}%</p>
            </div>
            <p className="mt-1.5 text-lg font-semibold tracking-[-0.02em] tabular-nums">
              {counts.bedsTaken} <span className="text-sm font-normal text-neutral-500">of {counts.bedsInService}</span>
            </p>
            <div
              className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80"
              role="progressbar"
              aria-label="Beds taken"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <div className="h-full rounded-full bg-ocean transition-[width] duration-700" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-3 text-xs text-neutral-600">{data.period}</p>
          </>
        ) : (
          <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
            <div className="h-3.5 w-20 rounded-full bg-white/80" />
            <div className="mt-3 h-6 w-16 rounded-lg bg-white/80" />
            <div className="mt-3 h-1.5 w-full rounded-full bg-white/80" />
            <div className="mt-3 h-3 w-36 rounded-full bg-white/80" />
          </div>
        )}
      </div>

      <div className="mt-4 space-y-1 border-t border-neutral-200 pt-4">
        <Link href="/dashboard" className={`${linkBase} text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950`}>
          <Users aria-hidden="true" />
          Student view
        </Link>
        <LogoutButton
          onLoggedOut={clearSession}
          className={`${linkBase} w-full text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950 disabled:opacity-60`}
        >
          <LogOut aria-hidden="true" />
          Log out
        </LogoutButton>
      </div>
    </aside>
  );
}
