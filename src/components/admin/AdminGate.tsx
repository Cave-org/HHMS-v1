"use client";

import type { ReactNode } from "react";
import { RotateCw, WifiOff } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { btn } from "@/components/dashboard/ui";
import { useAdmin } from "./AdminStore";

/** Shows the page, or a clear error with a retry when the office data failed to load. */
export default function AdminGate({ children }: { children: ReactNode }) {
  const { status, loadError, reload } = useAdmin();
  // A student who opens /admin is handled by AdminFrame, outside the office chrome.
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
