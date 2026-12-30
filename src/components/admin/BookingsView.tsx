"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { btn, panel, tab, tabStrip } from "@/components/dashboard/ui";
import type { AdminBooking } from "@/lib/domain/admin";
import { formatCedis, formatDate, formatShortDate } from "@/lib/format";
import { useAdmin } from "./AdminStore";
import ConfirmDialog from "./ConfirmDialog";
import { TableSkeleton } from "./Skeletons";
import { ActionButton, holdLabel, table } from "./ui";

type Filter = "awaiting_payment" | "confirmed" | "all";

const filters: { id: Filter; label: string }[] = [
  { id: "awaiting_payment", label: "Deposit due" },
  { id: "confirmed", label: "Confirmed" },
  { id: "all", label: "All" },
];

/** Extra days the office can give at once. Matches the API's limit of 1 to 7. */
const EXTEND_BY = 2;

export default function BookingsView() {
  const { data, today, extendHold, releaseBooking } = useAdmin();
  const [filter, setFilter] = useState<Filter>("awaiting_payment");
  const [releasing, setReleasing] = useState<AdminBooking | null>(null);

  if (!data) return <TableSkeleton />;

  const rows = data.bookings
    .filter((b) => filter === "all" || b.status === filter)
    .sort((a, b) =>
      a.status === "awaiting_payment" && b.status === "awaiting_payment"
        ? a.holdUntil.localeCompare(b.holdUntil)
        : b.createdAt.localeCompare(a.createdAt),
    );

  return (
    <section className={panel} aria-label="Bookings">
      <div className="flex flex-wrap items-center gap-3 border-b border-neutral-100 p-4 sm:px-6">
        <div role="tablist" aria-label="Show" className={`${tabStrip} w-fit`}>
          {filters.map((f) => {
            const count = data.bookings.filter((b) => f.id === "all" || b.status === f.id).length;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={tab(filter === f.id)}
              >
                {f.label}
                <span className={`text-xs tabular-nums ${filter === f.id ? "text-white/80" : "text-neutral-400"}`}>{count}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-neutral-500 md:ml-auto">A bed is held for 3 days while the student pays the deposit.</p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          plain
          icon={CalendarClock}
          title={filter === "awaiting_payment" ? "No deposits waiting" : "No bookings here"}
          text="New bookings show up here as soon as a student reserves a bed."
        />
      ) : (
        <div className={table.wrap}>
          <table className={table.table}>
            <thead>
              <tr>
                <th scope="col" className={table.th}>Student</th>
                <th scope="col" className={table.th}>Bed</th>
                <th scope="col" className={table.th}>Booked</th>
                <th scope="col" className={table.th}>Status</th>
                <th scope="col" className={table.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => {
                const hold = b.status === "awaiting_payment" ? holdLabel(b.holdUntil, today) : null;
                return (
                  <tr key={b.id} className={table.row}>
                    <td className={table.td}>
                      <Link href={`/admin/students/${encodeURIComponent(b.student.id)}`} className="font-medium hover:text-ocean">
                        {b.student.name}
                      </Link>
                      <span className="block text-xs text-neutral-500">{b.id}</span>
                    </td>
                    <td data-label="Bed" className={`${table.td} text-neutral-600`}>
                      Room {b.roomId}, {b.bedLabel}
                    </td>
                    <td data-label="Booked" className={`${table.td} text-neutral-600`}>{formatShortDate(b.createdAt)}</td>
                    <td data-label="Status" className={table.td}>
                      {hold ? (
                        <>
                          <span className="block font-medium">{formatCedis(b.deposit)} deposit due</span>
                          <span className={`block text-xs ${hold.ending ? "font-medium text-danger" : "text-neutral-500"}`}>
                            {hold.text} ({formatShortDate(b.holdUntil)})
                          </span>
                        </>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-0.5 text-xs font-medium text-emerald-800">
                          <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
                          Confirmed
                        </span>
                      )}
                    </td>
                    <td className={`${table.td} ${table.action} text-right`}>
                      {b.status === "awaiting_payment" && (
                        <span className="inline-flex gap-1.5">
                          <ActionButton
                            onRun={() => extendHold(b.id, EXTEND_BY)}
                            className={`${btn.secondary} h-9 px-3`}
                            label={`Give ${b.student.name} ${EXTEND_BY} more days`}
                          >
                            +{EXTEND_BY} days
                          </ActionButton>
                          <button type="button" onClick={() => setReleasing(b)} className={`${btn.ghost} text-danger hover:bg-red-50 hover:text-danger`}>
                            Release
                          </button>
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={releasing !== null}
        onClose={() => setReleasing(null)}
        title="Release this bed?"
        description={
          releasing
            ? `${releasing.student.name} loses Room ${releasing.roomId}, ${releasing.bedLabel}, and it goes back on the list for others. They can book again if a bed is free.`
            : ""
        }
        confirmLabel="Release bed"
        danger
        onConfirm={() => (releasing ? releaseBooking(releasing.id) : Promise.resolve())}
      >
        {releasing && (
          <p className="mb-5 text-sm text-neutral-600">
            Hold {holdLabel(releasing.holdUntil, today).text.toLowerCase()}, on {formatDate(releasing.holdUntil)}.
          </p>
        )}
      </ConfirmDialog>
    </section>
  );
}
