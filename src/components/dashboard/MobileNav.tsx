"use client";

import { navItems } from "./nav";
import { scrollToSection, useActiveSection } from "./useActiveSection";
import { useDashboard } from "./DashboardStore";

export default function MobileNav() {
  const active = useActiveSection();
  const { unreadCount } = useDashboard();

  return (
    <nav
      aria-label="Dashboard"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto flex max-w-md justify-around px-2">
        {navItems.map(({ id, short, icon: Icon }) => {
          const isActive = active === id;
          return (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => scrollToSection(e, id)}
                aria-current={isActive ? "location" : undefined}
                className={`relative flex flex-col items-center gap-1 px-2.5 py-2 text-[11px] font-medium transition-colors ${
                  isActive ? "text-neutral-950" : "text-neutral-500"
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-lg transition-colors ${
                    isActive ? "bg-accent-soft" : ""
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                </span>
                {short}
                {id === "notices" && unreadCount > 0 && (
                  <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-neutral-950 ring-2 ring-white">
                    <span className="sr-only">{unreadCount} unread</span>
                  </span>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
