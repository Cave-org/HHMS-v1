"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import { navIntent } from "./nav-intent";

/**
 * Ends the session on the server, then goes to the home page.
 * Always navigates away, even if the request fails, so a shared computer
 * never stays on the dashboard after someone presses "Log out".
 */
export default function LogoutButton({
  className,
  children,
  onLoggedOut,
}: {
  className?: string;
  children: ReactNode;
  /** Clear anything the signed-out user shouldn't leave behind (e.g. dashboard data). */
  onLoggedOut?: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function logout() {
    if (busy) return;
    setBusy(true);
    try {
      await authApi().logout();
    } catch {
      // Ignore: leave the dashboard anyway. The server session expires on its own.
    }
    onLoggedOut?.();
    navIntent.scrollTopOnHome = true;
    router.replace("/");
    // Pages stay alive in the background after we leave, so don't leave this button stuck.
    setBusy(false);
  }

  return (
    <button type="button" onClick={logout} disabled={busy} aria-busy={busy} className={className}>
      {children}
    </button>
  );
}
