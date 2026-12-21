"use client";

import { Suspense, type ReactNode } from "react";
import { usePathname } from "next/navigation";

type Render = (path: string | null) => ReactNode;

/**
 * Renders navigation that depends on the current URL.
 *
 * The URL isn't known while Next.js prerenders a page with dynamic segments
 * (like /dashboard/requests/[id]), so the URL read sits inside Suspense: the
 * prerendered shell renders with `null` (nothing highlighted), and the
 * highlight appears as soon as the URL is known.
 */
export default function CurrentPath({ children }: { children: Render }) {
  return (
    <Suspense fallback={children(null)}>
      <Reader>{children}</Reader>
    </Suspense>
  );
}

function Reader({ children }: { children: Render }) {
  return children(usePathname());
}
