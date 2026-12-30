"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, Users } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { input, panel, tab, textLink, tabStrip } from "@/components/dashboard/ui";
import type { AdminStudent } from "@/lib/domain/admin";
import { formatShortDate, initials } from "@/lib/format";
import { useAdmin } from "./AdminStore";
import { TableSkeleton } from "./Skeletons";
import { StudentStatusBadge, table } from "./ui";

type Filter = "review" | "waiting" | "approved" | "all";

const filters: { id: Filter; label: string; match: (s: AdminStudent) => boolean }[] = [
  { id: "review", label: "To review", match: (s) => s.status === "pending_review" },
  { id: "waiting", label: "Waiting on student", match: (s) => s.status === "action_required" },
  { id: "approved", label: "Approved", match: (s) => s.status === "approved" },
  { id: "all", label: "All", match: () => true },
];

function placeFor(s: AdminStudent): string {
  if (!s.booking) return "No room yet";
  const where = `${s.booking.roomId}, ${s.booking.bedLabel}`;
  return s.booking.status === "confirmed" ? where : `${where} (deposit due)`;
}

export default function StudentsView() {
  const { data } = useAdmin();
  const [filter, setFilter] = useState<Filter>("review");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    if (!data) return [];
    const match = filters.find((f) => f.id === filter)!.match;
    const q = query.trim().toLowerCase();
    return data.students.filter(
      (s) =>
        match(s) &&
        (!q || s.fullName.toLowerCase().includes(q) || s.studentId.includes(q) || s.email.includes(q)),
    );
  }, [data, filter, query]);

  if (!data) return <TableSkeleton />;

  return (
    <section className={panel} aria-label="Students">
      <div className="flex flex-col gap-3 border-b border-neutral-100 p-4 sm:px-6 md:flex-row md:items-center">
        <div role="tablist" aria-label="Show" className={`${tabStrip} w-fit`}>
          {filters.map((f) => {
            const count = data.students.filter(f.match).length;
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
        <label className="relative md:ml-auto md:w-64">
          <span className="sr-only">Search students</span>
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Name, student ID or email"
            maxLength={80}
            className={`${input} h-10 pl-10`}
          />
        </label>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          plain
          icon={Users}
          title={query ? "No students match that search" : filter === "review" ? "No applications to review" : "No students here"}
          text={query ? "Check the spelling, or search by student ID." : "New sign-ups appear under To review."}
        />
      ) : (
        <div className={table.wrap}>
          <table className={table.table}>
            <thead>
              <tr>
                <th scope="col" className={table.th}>Student</th>
                <th scope="col" className={table.th}>Programme</th>
                <th scope="col" className={table.th}>Room</th>
                <th scope="col" className={table.th}>Signed up</th>
                <th scope="col" className={table.th}>Status</th>
                <th scope="col" className={table.th}><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((s) => (
                <tr key={s.id} className={table.row}>
                  <td className={table.td}>
                    <span className="flex items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-aqua/40 text-xs font-semibold text-ocean-ink">
                        {initials(s.fullName)}
                      </span>
                      <span className="min-w-0">
                        <span className="block font-medium">{s.fullName}</span>
                        <span className="block text-xs text-neutral-500 tabular-nums">{s.studentId}</span>
                      </span>
                    </span>
                  </td>
                  <td data-label="Programme" className={`${table.td} text-neutral-600`}>
                    {s.programme}
                    <span className="block text-xs text-neutral-500">{s.level}</span>
                  </td>
                  <td data-label="Room" className={`${table.td} text-neutral-600`}>{placeFor(s)}</td>
                  <td data-label="Signed up" className={`${table.td} text-neutral-600`}>{formatShortDate(s.appliedAt.slice(0, 10))}</td>
                  <td data-label="Status" className={table.td}>
                    <StudentStatusBadge status={s.status} />
                  </td>
                  <td className={`${table.td} ${table.action} text-right`}>
                    <Link
                      href={`/admin/students/${encodeURIComponent(s.id)}`}
                      className={textLink}
                      aria-label={`${s.status === "pending_review" ? "Review" : "View"} ${s.fullName}`}
                    >
                      {s.status === "pending_review" ? "Review" : "View"}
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
