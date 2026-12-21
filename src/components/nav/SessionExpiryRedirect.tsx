"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { setUnauthorizedHandler } from "@/lib/api";

/**
 * When the server says the session has ended, go to the log-in page and come
 * back here afterwards. Mounted once in the dashboard and office layouts.
 */
export default function SessionExpiryRedirect() {
  const router = useRouter();
  useEffect(
    () =>
      setUnauthorizedHandler(() => {
        const here = window.location.pathname + window.location.search;
        router.replace(`/login?next=${encodeURIComponent(here)}&expired=1`);
      }),
    [router],
  );
  return null;
}
