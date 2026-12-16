"use client";

import Link from "next/link";
import { LifeBuoy, LogOut } from "lucide-react";
import BackHomeLink from "@/components/nav/BackHomeLink";
import { navItems, useCurrentNav } from "./nav";
import { useDashboard } from "./DashboardStore";
import { billing, cedis } from "./data";
import { SidebarBalanceSkeleton } from "./Skeletons";

function Brand() {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-ocean text-[13px] font-semibold text-white">
        H
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-neutral-950">Harmony</span>
    </span>
  );
}

export { Brand };

const linkBase =
  "flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors [&_svg]:size-4";

export default function Sidebar() {
  const active = useCurrentNav().href;
  const { ready, balance, paid, unreadCount, openPay } = useDashboard();
  const pct = Math.min(100, Math.round((paid / billing.total) * 100));

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-neutral-200 bg-white px-4 py-5 lg:flex">
      <BackHomeLink ariaLabel="Harmony home" className="mx-2 flex h-10 items-center rounded-lg">
        <Brand />
      </BackHomeLink>

      <p className="mx-3 mt-8 text-xs font-medium text-neutral-500">Student</p>
      <nav aria-label="Dashboard" className="mt-2">
        <ul className="space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const isActive = active === href;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`${linkBase} ${
                    isActive
                      ? "bg-ocean/10 text-ocean"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                  }`}
                >
                  <Icon aria-hidden="true" />
                  {label}
                  {href === "/dashboard/notices" && unreadCount > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-ocean px-1.5 text-[11px] font-semibold text-white">
                      {unreadCount}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {!ready && <SidebarBalanceSkeleton />}
      {ready && balance > 0 && (
        <div className="relative mt-auto overflow-hidden rounded-2xl border border-ocean/15 bg-aqua/25 p-4">
          <div className="relative flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-ocean-ink">Balance due</p>
            <p className="rounded-full bg-white/80 px-2 py-0.5 text-[11px] font-medium text-ocean tabular-nums">{pct}% paid</p>
          </div>
          <p className="relative mt-1.5 text-lg font-semibold tracking-[-0.02em] text-neutral-950 tabular-nums">
            {cedis(balance)}
          </p>
          <div
            className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/80"
            role="progressbar"
            aria-label="Fees paid"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pct}
          >
            <div className="h-full rounded-full bg-ocean transition-[width] duration-700" style={{ width: `${pct}%` }} />
          </div>
          <div className="relative mt-3.5 flex items-center justify-between gap-2">
            <p className="text-xs text-neutral-600">Due {billing.dueDate}</p>
            <button
              type="button"
              onClick={openPay}
              className="inline-flex h-8 items-center rounded-full bg-ocean px-3.5 shadow-[0_1px_2px_rgb(54_116_181/0.3)] text-xs font-medium text-white transition-colors hover:bg-ocean-2 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ocean/30"
            >
              Pay now
            </button>
          </div>
        </div>
      )}

      <div className={`space-y-1 border-t border-neutral-200 pt-4 ${!ready || balance > 0 ? "mt-4" : "mt-auto"}`}>
        <Link
          href="/#faq"
          className={`${linkBase} text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950`}
        >
          <LifeBuoy aria-hidden="true" />
          Help
        </Link>
        <BackHomeLink
          className={`${linkBase} text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950`}
        >
          <LogOut aria-hidden="true" />
          Log out
        </BackHomeLink>
      </div>
    </aside>
  );
}
