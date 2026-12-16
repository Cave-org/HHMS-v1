"use client";

import Link from "next/link";
import { LifeBuoy, LogOut } from "lucide-react";
import BackHomeLink from "@/components/nav/BackHomeLink";
import { navItems, useCurrentNav } from "./nav";
import { useDashboard } from "./DashboardStore";
import { billing, cedis } from "./data";
import { btn } from "./ui";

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
  const { balance, unreadCount, openPay } = useDashboard();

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

      {balance > 0 && (
        <div className="mt-auto rounded-2xl bg-mint p-4">
          <p className="text-xs font-medium text-neutral-600">Due {billing.dueDate}</p>
          <p className="mt-1 text-xl font-semibold tracking-tight text-neutral-950">
            {cedis(balance)}
          </p>
          <button type="button" onClick={openPay} className={`${btn.primary} mt-4 w-full`}>
            Pay now
          </button>
        </div>
      )}

      <div className={`space-y-1 border-t border-neutral-200 pt-4 ${balance > 0 ? "mt-4" : "mt-auto"}`}>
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
