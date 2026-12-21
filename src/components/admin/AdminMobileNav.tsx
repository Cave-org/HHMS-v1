"use client";

import Link from "next/link";
import AdminActivePage from "./AdminActivePage";
import { useAdmin } from "./AdminStore";
import { adminNav } from "./nav";

/** Phone tab bar. Seven sections, so it scrolls sideways on very narrow screens. */
export default function AdminMobileNav() {
  const { counts } = useAdmin();
  return (
    <nav
      aria-label="Hall office"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-neutral-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <AdminActivePage>
        {(current) => (
          <ul className="mx-auto flex max-w-xl justify-between overflow-x-auto px-1">
            {adminNav.map(({ href, short, icon: Icon, badge }) => {
              const isActive = current?.href === href;
              const count = badge ? counts[badge] : 0;
              return (
                <li key={href} className="shrink-0">
                  <Link
                    href={href}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative flex min-w-[52px] flex-col items-center gap-1 px-1 py-2 text-[10.5px] font-medium transition-colors ${
                      isActive ? "text-ocean" : "text-neutral-500"
                    }`}
                  >
                    <span className={`flex h-7 w-10 items-center justify-center rounded-lg ${isActive ? "bg-ocean/10" : ""}`}>
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    {short}
                    {count > 0 && (
                      <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-ocean ring-2 ring-white">
                        <span className="sr-only">{count} need attention</span>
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
  );
}
