"use client";

import { Suspense, type ReactNode } from "react";
import { useCurrentNav, type CurrentPage } from "./nav";

type Render = (current: CurrentPage | null) => ReactNode;

/**
 * Renders navigation that depends on the current URL.
 *
 * The URL isn't known while Next.js prerenders a page with dynamic segments
 * (like /dashboard/requests/[id]), so the URL read sits inside Suspense:
 * the prerendered shell shows the links with nothing highlighted (`null`),
 * and the highlight appears as soon as the URL is known.
 */
export default function ActivePage({ children }: { children: Render }) {
  return (
    <Suspense fallback={children(null)}>
      <Reader>{children}</Reader>
    </Suspense>
  );
}

function Reader({ children }: { children: Render }) {
  return children(useCurrentNav());
}
