"use client";

import { useState } from "react";
import Link from "next/link";
import { LogOut, MoreHorizontal, Users } from "lucide-react";
import LogoutButton from "@/components/nav/LogoutButton";
import Modal from "@/components/ui/Modal";
import AdminActivePage from "./AdminActivePage";
import { useAdmin } from "./AdminStore";
import { adminNav, type AdminNavItem } from "./nav";

/** The four sections the office opens most; the rest sit behind "More". */
const PRIMARY = ["/admin", "/admin/calendar", "/admin/students", "/admin/requests"];

const tabClass = (active: boolean) =>
  `relative flex w-full flex-col items-center gap-1 py-2 text-[11px] font-medium transition-colors ${
    active ? "text-ocean" : "text-neutral-500"
  }`;

/** Phone tab bar: four tabs and a "More" sheet, so nothing is cut off at the edge. */
export default function AdminMobileNav() {
  const { counts, clearSession } = useAdmin();
  const [moreOpen, setMoreOpen] = useState(false);
  const primary = PRIMARY.map((href) => adminNav.find((i) => i.href === href)).filter(Boolean) as AdminNavItem[];
  const more = adminNav.filter((i) => !PRIMARY.includes(i.href));
  const count = (i: AdminNavItem) => (i.badge ? counts[i.badge] : 0);
  const moreCount = more.reduce((sum, i) => sum + count(i), 0);

  return (
    <nav
      aria-label="Hall office"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-canvas-line bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_-12px_rgb(0_0_0/0.15)] backdrop-blur-md lg:hidden"
    >
      <AdminActivePage>
        {(current) => {
          const inMore = !!current && more.some((i) => i.href === current.href);
          return (
            <>
              <ul className="mx-auto grid max-w-xl grid-cols-5 px-1">
                {primary.map((item) => {
                  const { href, short, icon: Icon } = item;
                  const isActive = current?.href === href;
                  const n = count(item);
                  return (
                    <li key={href}>
                      <Link href={href} aria-current={isActive ? "page" : undefined} className={tabClass(isActive)}>
                        <span className={`flex h-7 w-11 items-center justify-center rounded-lg transition-colors ${isActive ? "bg-ocean/10" : ""}`}>
                          <Icon size={18} aria-hidden="true" />
                        </span>
                        {short}
                        {n > 0 && <Dot label={`${n} need attention`} />}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <button
                    type="button"
                    onClick={() => setMoreOpen(true)}
                    aria-haspopup="dialog"
                    aria-expanded={moreOpen}
                    className={tabClass(inMore)}
                  >
                    <span className={`flex h-7 w-11 items-center justify-center rounded-lg transition-colors ${inMore ? "bg-ocean/10" : ""}`}>
                      <MoreHorizontal size={18} aria-hidden="true" />
                    </span>
                    {inMore && current ? current.label.split(" ")[0] : "More"}
                    {moreCount > 0 && <Dot label={`${moreCount} need attention`} />}
                  </button>
                </li>
              </ul>

              <Modal open={moreOpen} onClose={() => setMoreOpen(false)} title="More" sheet>
                <ul className="-mx-2 grid grid-cols-3 gap-1.5">
                  {more.map((item) => {
                    const { href, label, icon: Icon } = item;
                    const isActive = current?.href === href;
                    const n = count(item);
                    return (
                      <li key={href}>
                        <Link
                          href={href}
                          onClick={() => setMoreOpen(false)}
                          aria-current={isActive ? "page" : undefined}
                          className={`relative flex h-full flex-col items-center gap-2 rounded-2xl px-2 py-4 text-center text-[13px] font-medium transition-colors ${
                            isActive ? "bg-ocean/10 text-ocean-ink" : "text-neutral-700 hover:bg-neutral-50"
                          }`}
                        >
                          <span
                            className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isActive ? "bg-white text-ocean" : "bg-neutral-100 text-neutral-600"}`}
                          >
                            <Icon size={20} aria-hidden="true" />
                          </span>
                          {label}
                          {n > 0 && (
                            <span className="absolute right-3 top-3 min-w-5 rounded-full bg-ocean px-1.5 text-[11px] font-semibold leading-5 text-white">
                              {n}
                              <span className="sr-only"> need attention</span>
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
                <div className="mt-5 flex gap-2 border-t border-neutral-100 pt-5">
                  <Link
                    href="/dashboard"
                    onClick={() => setMoreOpen(false)}
                    className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-100 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-200"
                  >
                    <Users size={16} aria-hidden="true" />
                    Student view
                  </Link>
                  <LogoutButton onLoggedOut={clearSession} className="flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-100 text-sm font-medium text-neutral-800 transition-colors hover:bg-neutral-200">
                    <LogOut size={16} aria-hidden="true" />
                    Log out
                  </LogoutButton>
                </div>
              </Modal>
            </>
          );
        }}
      </AdminActivePage>
    </nav>
  );
}

function Dot({ label }: { label: string }) {
  return (
    <span className="absolute right-[calc(50%-20px)] top-1.5 h-2 w-2 rounded-full bg-ocean ring-2 ring-white">
      <span className="sr-only">{label}</span>
    </span>
  );
}
