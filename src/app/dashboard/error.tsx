"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { btn } from "@/components/dashboard/ui";
import { reportError } from "@/lib/monitoring";

/** Shown inside the dashboard frame when a dashboard page crashes. */
export default function DashboardError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    reportError(error, { area: "dashboard" });
  }, [error]);

  return (
    <div role="alert">
      <EmptyState
        icon={TriangleAlert}
        title="This page ran into a problem"
        text="Your data is safe. Try again, and if it keeps happening, contact the hall office."
        action={
          <button type="button" onClick={retry} className={btn.primary}>
            <RotateCw aria-hidden="true" />
            Try again
          </button>
        }
      />
    </div>
  );
}
