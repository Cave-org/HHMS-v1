"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, CircleCheck, UserCheck, Wallet, Wrench, type LucideIcon } from "lucide-react";
import PageHeader, { PanelHeader } from "@/components/dashboard/PageHeader";
import { RequestStatusBadge } from "@/components/dashboard/RequestStatus";
import { panel, textLink } from "@/components/dashboard/ui";
import { formatCedis, formatShortDate, initials } from "@/lib/format";
import { useAdmin } from "./AdminStore";
import { StatsSkeleton, TableSkeleton } from "./Skeletons";
import { holdLabel } from "./ui";

function Stat({
  href,
  icon: Icon,
  label,
  value,
  note,
  alert,
}: {
  href: string;
  icon: LucideIcon;
  label: string;
  value: string;
  note: string;
  alert?: boolean;
}) {
  return (
    <Link
      href={href}
      className={`${panel} group flex flex-col p-5 transition-shadow hover:shadow-[0_0_0_1px_var(--color-ocean),0_1px_3px_rgb(0_0_0/0.1)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ocean/30`}
    >
      <span className="flex items-center gap-2.5 text-sm text-neutral-500">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${alert ? "bg-red-50 text-danger" : "bg-ocean/10 text-ocean"}`}>
          <Icon size={16} aria-hidden="true" />
        </span>
        {label}
      </span>
      <span className="mt-3 whitespace-nowrap text-[1.4rem] font-semibold leading-none tracking-[-0.03em] tabular-nums text-neutral-950 min-[400px]:text-[1.75rem]">
        {value}
      </span>
      <span className={`mt-2.5 text-xs ${alert ? "font-medium text-danger" : "text-neutral-500"}`}>{note}</span>
    </Link>
  );
}

function AllClear({ text }: { text: string }) {
  return (
    <p className="flex items-center gap-2.5 px-6 py-8 text-sm text-neutral-500">
      <CircleCheck size={16} className="text-ok" aria-hidden="true" />
      {text}
    </p>
  );
}

export default function AdminOverview() {
  const { data, counts, today } = useAdmin();

  const header = (
    <PageHeader
      title="Today at the hall"
      description={data ? `${data.period}. Fees are due ${formatShortDate(data.dueDate)}.` : "Loading the hall's numbers"}
    />
  );

  if (!data) {
    return (
      <div className="space-y-8">
        {header}
        <StatsSkeleton />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
          <TableSkeleton rows={3} filters={false} />
          <TableSkeleton rows={3} filters={false} />
        </div>
      </div>
    );
  }

  const toReview = data.students.filter((s) => s.status === "pending_review").slice(0, 4);
  const toAssign = data.requests
    .filter((r) => r.status === "open" && !r.assignee)
    .sort((a, b) => Number(b.urgent) - Number(a.urgent))
    .slice(0, 4);
  const holds = data.bookings
    .filter((b) => b.status === "awaiting_payment")
    .sort((a, b) => a.holdUntil.localeCompare(b.holdUntil));

  return (
    <div className="space-y-8">
      {header}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          href="/admin/students"
          icon={UserCheck}
          label="To review"
          value={String(counts.pending)}
          note={counts.actionRequired ? `${counts.actionRequired} waiting on the student` : "Applications"}
        />
        <Stat
          href="/admin/requests"
          icon={Wrench}
          label="Repairs open"
          value={String(counts.openRequests)}
          note={counts.urgentOpen ? `${counts.urgentOpen} urgent, ${counts.unassigned} not assigned` : `${counts.unassigned} not assigned`}
          alert={counts.urgentOpen > 0}
        />
        <Stat
          href="/admin/bookings"
          icon={CalendarClock}
          label="Deposits due"
          value={String(counts.holds)}
          note={counts.holdsEnding ? `${counts.holdsEnding} hold ends today or has ended` : "Beds on hold"}
          alert={counts.holdsEnding > 0}
        />
        <Stat
          href="/admin/payments"
          icon={Wallet}
          label="Fees owed"
          value={formatCedis(counts.outstanding)}
          note={`${formatCedis(counts.collected)} collected this semester`}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <section className={`${panel} overflow-hidden`} aria-labelledby="review-title">
          <div className="p-6 pb-2">
            <PanelHeader
              id="review-title"
              title="Applications to review"
              subtitle="Check the student ID, then approve so they can book."
              action={
                <Link href="/admin/students" className={textLink}>
                  All students
                </Link>
              }
            />
          </div>
          {toReview.length === 0 ? (
            <AllClear text="No applications waiting." />
          ) : (
            <ul className="divide-y divide-neutral-100 pb-2">
              {toReview.map((s) => (
                <li key={s.id}>
                  <Link
                    href={`/admin/students/${encodeURIComponent(s.id)}`}
                    className="flex items-center gap-3 px-6 py-3.5 transition-colors hover:bg-neutral-50"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-aqua/40 text-xs font-semibold text-ocean-ink">
                      {initials(s.fullName)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{s.fullName}</span>
                      <span className="block truncate text-xs text-neutral-500">
                        {s.programme}, {s.level}
                      </span>
                    </span>
                    <span className="text-xs text-neutral-500">{formatShortDate(s.appliedAt)}</span>
                    <ArrowRight size={16} className="text-neutral-400" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className={`${panel} overflow-hidden`} aria-labelledby="assign-title">
          <div className="p-6 pb-2">
            <PanelHeader
              id="assign-title"
              title="Repairs to assign"
              subtitle="Urgent ones first."
              action={
                <Link href="/admin/requests" className={textLink}>
                  All requests
                </Link>
              }
            />
          </div>
          {toAssign.length === 0 ? (
            <AllClear text="Every open request has someone on it." />
          ) : (
            <ul className="divide-y divide-neutral-100 pb-2">
              {toAssign.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/admin/requests/${encodeURIComponent(r.id)}`}
                    className="flex items-center gap-3 px-6 py-3.5 transition-colors hover:bg-neutral-50"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">{r.title}</span>
                        {r.urgent && (
                          <span className="shrink-0 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-danger">
                            Urgent
                          </span>
                        )}
                      </span>
                      <span className="block truncate text-xs text-neutral-500">
                        {r.roomId ? `Room ${r.roomId}` : "No room"}, {r.student.name}, {r.category}
                      </span>
                    </span>
                    <RequestStatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {holds.length > 0 && (
        <section className={`${panel} overflow-hidden`} aria-labelledby="holds-title">
          <div className="p-6 pb-2">
            <PanelHeader
              id="holds-title"
              title="Beds on hold"
              subtitle="Booked, waiting for the deposit. Release a bed if the hold has ended."
              action={
                <Link href="/admin/bookings" className={textLink}>
                  All bookings
                </Link>
              }
            />
          </div>
          <ul className="divide-y divide-neutral-100 pb-2">
            {holds.map((b) => {
              const hold = holdLabel(b.holdUntil, today);
              return (
                <li key={b.id} className="flex items-center gap-3 px-6 py-3.5">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{b.student.name}</span>
                    <span className="block text-xs text-neutral-500">
                      Room {b.roomId}, {b.bedLabel}, deposit {formatCedis(b.deposit)}
                    </span>
                  </span>
                  <span className={`text-xs ${hold.ending ? "font-medium text-danger" : "text-neutral-500"}`}>
                    {hold.text}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
