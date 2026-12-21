"use client";

import type { ReactNode } from "react";
import CurrentPath from "@/components/nav/CurrentPath";
import { currentPage, type CurrentPage } from "./nav";

/** Navigation that highlights the current student page. See `CurrentPath`. */
export default function ActivePage({ children }: { children: (current: CurrentPage | null) => ReactNode }) {
  return <CurrentPath>{(path) => children(path ? currentPage(path) : null)}</CurrentPath>;
}
