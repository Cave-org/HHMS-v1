import {
  BedDouble,
  CalendarClock,
  CalendarDays,
  LayoutGrid,
  Megaphone,
  Palmtree,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  href: string;
  label: string;
  /** Label for the phone tab bar. */
  short: string;
  icon: LucideIcon;
  /** Which count to show as a badge (see `useAdmin().counts`). */
  badge?: "pending" | "unassigned" | "holds" | "vacationRequests";
};

/** Hall office sections, in the sidebar and the phone tab bar. */
export const adminNav: AdminNavItem[] = [
  { href: "/admin", label: "Overview", short: "Home", icon: LayoutGrid },
  { href: "/admin/calendar", label: "Calendar", short: "Calendar", icon: CalendarDays },
  { href: "/admin/students", label: "Students", short: "Students", icon: Users, badge: "pending" },
  { href: "/admin/rooms", label: "Rooms", short: "Rooms", icon: BedDouble },
  { href: "/admin/bookings", label: "Bookings", short: "Bookings", icon: CalendarClock, badge: "holds" },
  { href: "/admin/payments", label: "Payments", short: "Fees", icon: Wallet },
  { href: "/admin/requests", label: "Requests", short: "Repairs", icon: Wrench, badge: "unassigned" },
  { href: "/admin/vacation", label: "Vacation stays", short: "Vacation", icon: Palmtree, badge: "vacationRequests" },
  { href: "/admin/notices", label: "Notices", short: "Notices", icon: Megaphone },
];

export type AdminPage = { href: string; label: string };

/** The section `path` belongs to, for highlighting and the breadcrumb. */
export function adminPage(path: string): AdminPage {
  const item =
    adminNav.slice(1).find((n) => path === n.href || path.startsWith(`${n.href}/`)) ?? adminNav[0];
  return { href: item.href, label: item.label };
}
