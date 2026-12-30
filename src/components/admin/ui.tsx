"use client";

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { AccountStatus } from "@/lib/domain/types";
import type { BedState } from "@/lib/domain/admin";
import { useAdmin } from "./AdminStore";

/** Table look shared by every office list. */
export const table = {
  wrap: "overflow-x-auto",
  /** `table-cards` turns rows into cards on phones (see globals.css); give each cell a `data-label`. */
  table: "table-cards w-full border-separate border-spacing-0 text-left text-sm sm:min-w-[640px]",
  th: "sticky top-0 border-y border-canvas-line bg-canvas-2 px-4 py-3 text-xs font-medium text-neutral-500 first:pl-6 last:pr-6",
  td: "border-b border-neutral-100 px-4 py-3.5 align-middle first:pl-6 last:pr-6",
  row: "transition-colors hover:bg-canvas-2/70 [&:last-child>td]:border-b-0",
  /** The last cell with the row's button or link. */
  action: "td-action",
};

/**
 * A button for a one-click change (approve, remind, extend). Shows a spinner
 * while it runs and reports failures as a message, so lists stay simple.
 */
export function ActionButton({
  onRun,
  className,
  children,
  label,
}: {
  onRun: () => Promise<void>;
  className: string;
  children: ReactNode;
  /** Accessible name when the visible text is short (e.g. "Approve" in a table). */
  label?: string;
}) {
  const { attempt } = useAdmin();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-busy={busy}
      aria-label={label}
      className={className}
      onClick={async () => {
        setBusy(true);
        await attempt(onRun);
        setBusy(false);
      }}
    >
      {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

export const studentStatusInfo: Record<AccountStatus, { label: string; badge: string; dot: string }> = {
  pending_review: { label: "To review", badge: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  action_required: { label: "Waiting on student", badge: "bg-neutral-100 text-neutral-700", dot: "bg-neutral-400" },
  approved: { label: "Approved", badge: "bg-mint text-emerald-800", dot: "bg-ok" },
};

export function StudentStatusBadge({ status }: { status: AccountStatus }) {
  const s = studentStatusInfo[status];
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export const bedStateInfo: Record<BedState, { label: string; swatch: string }> = {
  free: { label: "Free", swatch: "bg-white border border-neutral-300" },
  held: { label: "Held, deposit due", swatch: "bg-aqua border border-ocean/30" },
  occupied: { label: "Occupied", swatch: "bg-ocean border border-ocean" },
  out_of_service: {
    label: "Out of service",
    swatch: "border border-neutral-300 bg-[repeating-linear-gradient(135deg,#e5e5e5_0_3px,#fff_3px_6px)]",
  },
};

/** "2 days left", "Ends today", "Ended 3 days ago" for a hold's end date. */
export function holdLabel(holdUntil: string, today: string): { text: string; ending: boolean } {
  const days = Math.round((Date.parse(holdUntil) - Date.parse(today)) / 86_400_000);
  if (days > 1) return { text: `${days} days left`, ending: false };
  if (days === 1) return { text: "Ends tomorrow", ending: false };
  if (days === 0) return { text: "Ends today", ending: true };
  return { text: `Ended ${-days} ${days === -1 ? "day" : "days"} ago`, ending: true };
}
