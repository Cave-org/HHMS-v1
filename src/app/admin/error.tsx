"use client"; // Error boundaries must be Client Components

import { useEffect } from "react";
import { RotateCw, TriangleAlert } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { btn } from "@/components/dashboard/ui";
import { reportError } from "@/lib/monitoring";

/** Shown inside the office frame when an office page crashes. */
export default function AdminError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    reportError(error, { area: "admin" });
  }, [error]);

  return (
    <div role="alert">
      <EmptyState
        icon={TriangleAlert}
        title="This page ran into a problem"
        text="Nothing was lost. Try again, and if it keeps happening, tell the team."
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
