"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Lock, RotateCw, WifiOff } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { btn } from "@/components/dashboard/ui";
import { useAdmin } from "./AdminStore";

/** Shows the page, or a clear error with a retry when the office data failed to load. */
export default function AdminGate({ children }: { children: ReactNode }) {
  const { status, loadError, loadErrorCode, reload } = useAdmin();
  if (status === "error" && loadErrorCode === "forbidden") {
    return (
      <div role="alert">
        <EmptyState
          icon={Lock}
          title="This area is for hall office staff"
          text="You're signed in with a student account. Your own dashboard has your room, fees and requests."
          action={
            <>
              <Link href="/dashboard" className={btn.primary}>
                Go to my dashboard
              </Link>
              <Link href="/login?next=/admin" className={btn.secondary}>
                Log in as staff
              </Link>
            </>
          }
        />
      </div>
    );
  }
  if (status === "error") {
    return (
      <div role="alert">
        <EmptyState
          icon={WifiOff}
          title="We couldn't load the hall office"
          text={loadError ?? "Please try again."}
          action={
            <button type="button" onClick={reload} className={btn.primary}>
              <RotateCw aria-hidden="true" />
              Try again
            </button>
          }
        />
      </div>
    );
  }
  return children;
}
