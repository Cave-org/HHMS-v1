"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Wrench } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { RequestStatusBadge } from "@/components/dashboard/RequestStatus";
import { panel, tab, textLink, tabStrip } from "@/components/dashboard/ui";
import type { AdminRequest } from "@/lib/domain/admin";
import { formatShortDate } from "@/lib/format";
import { useAdmin } from "./AdminStore";
import { TableSkeleton } from "./Skeletons";
import { table } from "./ui";

type Filter = "assign" | "progress" | "fixed" | "all";

const filters: { id: Filter; label: string; match: (r: AdminRequest) => boolean }[] = [
  { id: "assign", label: "To assign", match: (r) => r.status === "open" && !r.assignee },
  { id: "progress", label: "In progress", match: (r) => r.status === "in_progress" || (r.status === "open" && Boolean(r.assignee)) },
  { id: "fixed", label: "Fixed", match: (r) => r.status === "resolved" },
  { id: "all", label: "All", match: () => true },
];

export default function RequestsAdminView() {
  const { data } = useAdmin();
  const [filter, setFilter] = useState<Filter>("assign");

  const rows = useMemo(() => {
    if (!data) return [];
    const match = filters.find((f) => f.id === filter)!.match;
    // Urgent first, then newest.
    return data.requests.filter(match).sort((a, b) => Number(b.urgent) - Number(a.urgent) || b.createdAt.localeCompare(a.createdAt));
  }, [data, filter]);

  if (!data) return <TableSkeleton />;

  return (
    <section className={panel} aria-label="Maintenance requests">
      <div className="flex flex-wrap items-center gap-3 border-b border-neutral-100 p-4 sm:px-6">
        <div role="tablist" aria-label="Show" className={`${tabStrip} w-fit`}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={tab(filter === f.id)}
            >
              {f.label}
              <span className={`text-xs tabular-nums ${filter === f.id ? "text-white/80" : "text-neutral-400"}`}>
                {data.requests.filter(f.match).length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          plain
          icon={Wrench}
          title={filter === "assign" ? "Nothing waiting to be assigned" : "No requests here"}
          text="Problems students report from their dashboard land under To assign."
        />
      ) : (
        <div className={table.wrap}>
          <table className={table.table}>
            <thead>
              <tr>
                <th scope="col" className={table.th}>Problem</th>
                <th scope="col" className={table.th}>Room</th>
                <th scope="col" className={table.th}>Reported</th>
                <th scope="col" className={table.th}>Assigned to</th>
                <th scope="col" className={table.th}>Status</th>
                <th scope="col" className={table.th}><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={table.row}>
                  <td className={table.td}>
                    <span className="flex items-center gap-2">
                      <span className="font-medium">{r.title}</span>
                      {r.urgent && r.status !== "resolved" && r.status !== "cancelled" && (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-danger">Urgent</span>
                      )}
                    </span>
                    <span className="block text-xs text-neutral-500">
                      {r.category}, {r.id}
                    </span>
                  </td>
                  <td data-label="Room" className={`${table.td} text-neutral-600`}>
                    {r.roomId ?? "None"}
                    <span className="block text-xs text-neutral-500">{r.student.name}</span>
                  </td>
                  <td data-label="Reported" className={`${table.td} text-neutral-600`}>{formatShortDate(r.createdAt)}</td>
                  <td data-label="Assigned to" className={`${table.td} text-neutral-600`}>{r.assignee ?? <span className="text-neutral-400">Nobody yet</span>}</td>
                  <td data-label="Status" className={table.td}>
                    <RequestStatusBadge status={r.status} />
                  </td>
                  <td className={`${table.td} ${table.action} text-right`}>
                    <Link href={`/admin/requests/${encodeURIComponent(r.id)}`} className={textLink} aria-label={`Open request ${r.title}`}>
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
