import { BedDouble, Bell, LayoutGrid, Palmtree, Wallet, Wrench, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; short: string; icon: LucideIcon };

/** Main dashboard sections, shown in the sidebar and the phone tab bar. */
export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Overview", short: "Home", icon: LayoutGrid },
  { href: "/dashboard/room", label: "My room", short: "Room", icon: BedDouble },
  { href: "/dashboard/requests", label: "Requests", short: "Requests", icon: Wrench },
  { href: "/dashboard/notices", label: "Notices", short: "Notices", icon: Bell },
  { href: "/dashboard/payments", label: "Payments", short: "Payments", icon: Wallet },
  { href: "/dashboard/vacation", label: "Vacation stay", short: "Vacation", icon: Palmtree },
];

/** Pages outside the main list. `highlight` is the section lit up while on them. */
const otherPages: { href: string; label: string; highlight: string }[] = [
  { href: "/dashboard/profile", label: "Profile", highlight: "/dashboard/profile" },
  { href: "/dashboard/book", label: "Book a room", highlight: "/dashboard/room" },
];

export type CurrentPage = {
  /** Which sidebar link is active. */
  href: string;
  /** Name for the breadcrumb. */
  label: string;
};

function matches(path: string, href: string) {
  return path === href || path.startsWith(href + "/");
}

/** The page at `path`, for highlighting navigation and the breadcrumb. */
export function currentPage(path: string): CurrentPage {
  const other = otherPages.find((p) => matches(path, p.href));
  if (other) return { href: other.highlight, label: other.label };
  const item = navItems.slice(1).find((n) => matches(path, n.href)) ?? navItems[0];
  return { href: item.href, label: item.label };
}
