"use client";

import type { ReactNode } from "react";
import { RotateCw, WifiOff } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import EmptyState from "./EmptyState";
import { btn } from "./ui";

/** Shows the page, or a clear error with a retry when the dashboard failed to load. */
export default function DashboardGate({ children }: { children: ReactNode }) {
  const { status, loadError, reload } = useDashboard();
  if (status === "error") {
    return (
      <div role="alert">
        <EmptyState
          icon={WifiOff}
          title="We couldn't load your dashboard"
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
