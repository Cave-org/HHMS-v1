"use client";

import Link from "next/link";
import { LifeBuoy, LogOut } from "lucide-react";
import BackHomeLink from "@/components/nav/BackHomeLink";
import { navItems } from "./nav";
import { scrollToSection, useActiveSection } from "./useActiveSection";
import { useDashboard } from "./DashboardStore";
import { billing, cedis } from "./data";
import { btn } from "./ui";

function Brand() {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-neutral-950 text-[13px] font-semibold text-white">
        H
      </span>
      <span className="text-[15px] font-semibold tracking-tight text-neutral-950">Harmony</span>
    </span>
  );
}

export { Brand };

const linkBase =
  "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors [&_svg]:size-4";

export default function Sidebar() {
  const active = useActiveSection();
  const { balance, unreadCount, openPay } = useDashboard();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-neutral-200 bg-white px-3 py-4 lg:flex">
      <BackHomeLink ariaLabel="Harmony home" className="mx-2 flex h-9 items-center rounded-lg">
        <Brand />
      </BackHomeLink>

      <p className="mx-2.5 mt-6 text-xs font-medium text-neutral-500">Student</p>
      <nav aria-label="Dashboard" className="mt-1.5">
        <ul className="space-y-0.5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const isActive = active === id;
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => scrollToSection(e, id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`${linkBase} ${
                    isActive
                      ? "bg-neutral-100 text-neutral-950"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                  }`}
                >
                  <Icon aria-hidden="true" />
                  {label}
                  {id === "notices" && unreadCount > 0 && (
                    <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-soft px-1.5 text-[11px] font-semibold text-neutral-950">
                      {unreadCount}
                      <span className="sr-only"> unread</span>
                    </span>
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>

      {balance > 0 && (
        <div className="mt-auto rounded-2xl bg-accent-soft p-4">
          <p className="text-xs font-medium text-neutral-700">Due {billing.dueDate}</p>
          <p className="mt-0.5 text-lg font-semibold tracking-tight text-neutral-950">
            {cedis(balance)}
          </p>
          <button type="button" onClick={openPay} className={`${btn.primary} mt-3 w-full`}>
            Pay now
          </button>
        </div>
      )}

      <div className={`space-y-0.5 border-t border-neutral-200 pt-3 ${balance > 0 ? "mt-3" : "mt-auto"}`}>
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
