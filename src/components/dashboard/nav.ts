import { BedDouble, Bell, LayoutGrid, Wallet, Wrench, type LucideIcon } from "lucide-react";

export type NavItem = { id: string; label: string; short: string; icon: LucideIcon };

// Each item jumps to a section of the dashboard overview.
export const navItems: NavItem[] = [
  { id: "overview", label: "Overview", short: "Home", icon: LayoutGrid },
  { id: "room", label: "My room", short: "Room", icon: BedDouble },
  { id: "requests", label: "Requests", short: "Requests", icon: Wrench },
  { id: "notices", label: "Notices", short: "Notices", icon: Bell },
  { id: "payments", label: "Payments", short: "Payments", icon: Wallet },
];
