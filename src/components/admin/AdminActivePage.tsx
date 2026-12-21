"use client";

import type { ReactNode } from "react";
import CurrentPath from "@/components/nav/CurrentPath";
import { adminPage, type AdminPage } from "./nav";

/** Navigation that highlights the current office page. See `CurrentPath`. */
export default function AdminActivePage({ children }: { children: (current: AdminPage | null) => ReactNode }) {
  return <CurrentPath>{(path) => children(path ? adminPage(path) : null)}</CurrentPath>;
}
