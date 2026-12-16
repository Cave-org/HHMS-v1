"use client";

import { usePathname } from "next/navigation";
import { BedDouble, Bell, LayoutGrid, Wallet, Wrench, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; short: string; icon: LucideIcon };

// Each item opens its own page inside the dashboard.
export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", short: "Home", icon: LayoutGrid },
  { href: "/dashboard/room", label: "My room", short: "Room", icon: BedDouble },
  { href: "/dashboard/requests", label: "Requests", short: "Requests", icon: Wrench },
  { href: "/dashboard/notices", label: "Notices", short: "Notices", icon: Bell },
  { href: "/dashboard/payments", label: "Payments", short: "Payments", icon: Wallet },
];

/** The nav item for the page being shown. */
export function useCurrentNav(): NavItem {
  const path = usePathname() ?? "/dashboard";
  return (
    navItems
      .slice(1)
      .find((n) => path === n.href || path.startsWith(n.href + "/")) ?? navItems[0]
  );
}
