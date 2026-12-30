"use client";

import { useState } from "react";
import Link from "next/link";
import { BellRing, CircleCheck, Receipt } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { PanelHeader } from "@/components/dashboard/PageHeader";
import { btn, panel, tab, tabStrip } from "@/components/dashboard/ui";
import { formatCedis, formatDate, formatShortDate } from "@/lib/format";
import { useAdmin } from "./AdminStore";
import { StatsSkeleton, TableSkeleton } from "./Skeletons";
import { ActionButton, table } from "./ui";

export default function PaymentsAdminView() {
  const { data, counts, today, sendPaymentReminder } = useAdmin();
  const [show, setShow] = useState<"owing" | "paid">("owing");

  if (!data) {
    return (
      <div className="space-y-8">
        <StatsSkeleton count={3} />
        <TableSkeleton />
      </div>
    );
  }

  const billed = data.students.filter((s) => s.total !== null && s.booking?.status === "confirmed");
  const owing = billed.filter((s) => s.balance > 0).sort((a, b) => b.balance - a.balance);
  const paidUp = billed.filter((s) => s.balance === 0);
  const rows = show === "owing" ? owing : paidUp;
  const payments = data.payments.filter((p) => p.term === data.period).slice(0, 12);
  const billedTotal = billed.reduce((sum, s) => sum + (s.total ?? 0), 0);
  const pct = billedTotal ? Math.round((counts.collected / billedTotal) * 100) : 0;

  return (
    <div className="space-y-8">
      <dl className="grid gap-4 sm:grid-cols-3">
        <div className={`${panel} p-5`}>
          <dt className="text-sm text-neutral-500">Collected this semester</dt>
          <dd className="mt-3 text-[1.75rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">{formatCedis(counts.collected)}</dd>
          <dd className="mt-3">
            <div className="h-1.5 overflow-hidden rounded-full bg-neutral-100" role="progressbar" aria-label="Share of fees collected" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
              <div className="h-full rounded-full bg-ocean" style={{ width: `${pct}%` }} />
            </div>
            <span className="mt-2 block text-xs text-neutral-500">{pct}% of {formatCedis(billedTotal)} billed to residents</span>
          </dd>
        </div>
        <div className={`${panel} p-5`}>
          <dt className="text-sm text-neutral-500">Still owed</dt>
          <dd className="mt-3 text-[1.75rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">{formatCedis(counts.outstanding)}</dd>
          <dd className="mt-3 text-xs text-neutral-500">
            {counts.owing} {counts.owing === 1 ? "student" : "students"}, due {formatShortDate(data.dueDate)}
          </dd>
        </div>
        <div className={`${panel} p-5`}>
          <dt className="text-sm text-neutral-500">Paid in full</dt>
          <dd className="mt-3 text-[1.75rem] font-semibold leading-none tracking-[-0.03em] tabular-nums">{paidUp.length}</dd>
          <dd className="mt-3 text-xs text-neutral-500">of {billed.length} residents</dd>
        </div>
      </dl>

      <section className={panel} aria-labelledby="balances-title">
        <div className="flex flex-col gap-3 p-6 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <PanelHeader id="balances-title" title="Residents' balances" subtitle="Reminders go out by SMS and email, at most once a day." />
          <div role="tablist" aria-label="Show" className={`${tabStrip} w-fit`}>
            <button type="button" role="tab" aria-selected={show === "owing"} onClick={() => setShow("owing")} className={tab(show === "owing")}>
              Owing <span className={`text-xs tabular-nums ${show === "owing" ? "text-white/80" : "text-neutral-400"}`}>{owing.length}</span>
            </button>
            <button type="button" role="tab" aria-selected={show === "paid"} onClick={() => setShow("paid")} className={tab(show === "paid")}>
              Paid up <span className={`text-xs tabular-nums ${show === "paid" ? "text-white/80" : "text-neutral-400"}`}>{paidUp.length}</span>
            </button>
          </div>
        </div>
        {rows.length === 0 ? (
          <EmptyState
            plain
            icon={CircleCheck}
            title={show === "owing" ? "Everyone has paid" : "Nobody has paid in full yet"}
            text={show === "owing" ? "No resident owes anything this semester." : "Students who clear their balance show here."}
          />
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Student</th>
                  <th scope="col" className={table.th}>Room</th>
                  <th scope="col" className={`${table.th} text-right`}>Paid</th>
                  <th scope="col" className={`${table.th} text-right`}>Left to pay</th>
                  <th scope="col" className={table.th}><span className="sr-only">Remind</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map((s) => {
                  const remindedToday = s.remindedAt?.slice(0, 10) === today;
                  return (
                    <tr key={s.id} className={table.row}>
                      <td className={table.td}>
                        <Link href={`/admin/students/${encodeURIComponent(s.id)}`} className="font-medium hover:text-ocean">
                          {s.fullName}
                        </Link>
                        <span className="block text-xs text-neutral-500 tabular-nums">{s.phone}</span>
                      </td>
                      <td data-label="Room" className={`${table.td} text-neutral-600`}>{s.booking?.roomId}</td>
                      <td data-label="Paid" className={`${table.td} text-right tabular-nums text-neutral-600`}>
                        {formatCedis(s.paid)}
                        <span className="block text-xs text-neutral-400">of {formatCedis(s.total ?? 0)}</span>
                      </td>
                      <td data-label="Left to pay" className={`${table.td} text-right font-medium tabular-nums`}>{formatCedis(s.balance)}</td>
                      <td className={`${table.td} ${table.action} text-right`}>
                        {s.balance > 0 &&
                          (remindedToday ? (
                            <span className="text-xs text-neutral-500">Reminded today</span>
                          ) : (
                            <ActionButton
                              onRun={() => sendPaymentReminder(s.id)}
                              className={`${btn.secondary} h-9 px-3`}
                              label={`Remind ${s.fullName} to pay ${formatCedis(s.balance)}`}
                            >
                              <BellRing aria-hidden="true" />
                              Remind
                            </ActionButton>
                          ))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className={panel} aria-labelledby="recent-title">
        <div className="p-6 pb-4">
          <PanelHeader id="recent-title" title="Latest payments" subtitle={data.period} />
        </div>
        {payments.length === 0 ? (
          <EmptyState plain icon={Receipt} title="No payments yet" text="Payments made from student dashboards show here." />
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Reference</th>
                  <th scope="col" className={table.th}>Student</th>
                  <th scope="col" className={table.th}>Method</th>
                  <th scope="col" className={table.th}>Date</th>
                  <th scope="col" className={`${table.th} text-right`}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className={table.row}>
                    <td className={`${table.td} tabular-nums text-neutral-600`}>{p.id}</td>
                    <td data-label="Student" className={`${table.td} font-medium`}>{p.student.name}</td>
                    <td data-label="Method" className={`${table.td} text-neutral-600`}>{p.method}</td>
                    <td data-label="Date" className={`${table.td} text-neutral-600`}>{formatDate(p.date)}</td>
                    <td data-label="Amount" className={`${table.td} text-right tabular-nums`}>
                      <span
                        className={
                          p.status === "Successful"
                            ? "font-medium"
                            : p.status === "Failed"
                              ? "text-neutral-400 line-through decoration-neutral-300"
                              : "text-neutral-500"
                        }
                      >
                        {formatCedis(p.amount)}
                      </span>
                      {p.status !== "Successful" && (
                        <span className={`block text-xs ${p.status === "Failed" ? "text-danger" : "text-ocean"}`}>
                          {p.status === "Failed" ? "Didn't go through" : "Waiting for approval"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
