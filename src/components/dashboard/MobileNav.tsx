"use client";

import Link from "next/link";
import ActivePage from "./ActivePage";
import { navItems } from "./nav";
import { useDashboard } from "./DashboardStore";

export default function MobileNav() {
  const { unreadCount } = useDashboard();

  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ActivePage>
        {(current) => (
          <ul className="mx-auto flex max-w-md justify-around px-2">
            {navItems.map(({ href, short, icon: Icon }) => {
              const isActive = current?.href === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex flex-col items-center gap-1 px-1.5 py-2 text-[10.5px] font-medium transition-colors ${
                      isActive ? "text-ocean" : "text-neutral-500"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-10 items-center justify-center rounded-lg transition-colors ${
                        isActive ? "bg-ocean/10" : ""
                      }`}
                    >
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    {short}
                    {href === "/dashboard/notices" && unreadCount > 0 && (
                      <span className="absolute right-2.5 top-1.5 h-2 w-2 rounded-full bg-ocean ring-2 ring-white">
                        <span className="sr-only">{unreadCount} unread</span>
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </ActivePage>
    </nav>
  );
}
