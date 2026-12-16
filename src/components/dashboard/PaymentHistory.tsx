"use client";

import Link from "next/link";
import { ArrowRight, Download } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import { billing, cedis, type Payment } from "./data";
import { PanelHeader } from "./PageHeader";
import { panel, textLink } from "./ui";
import { PaymentsSkeleton } from "./Skeletons";

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-mint px-2.5 py-0.5 text-xs font-medium text-emerald-800">
      <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
      {status}
    </span>
  );
}

function PaymentsTable({ rows, onDownload }: { rows: Payment[]; onDownload: (p: Payment) => void }) {
  return (
    <>
      {/* Table on larger screens */}
      <div className="hidden overflow-hidden rounded-2xl border border-neutral-200 sm:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs text-neutral-500">
            <tr>
              <th scope="col" className="h-11 px-5 font-medium">Date</th>
              <th scope="col" className="h-11 px-5 font-medium">Receipt</th>
              <th scope="col" className="h-11 px-5 font-medium">Paid with</th>
              <th scope="col" className="h-11 px-5 font-medium">Status</th>
              <th scope="col" className="h-11 px-5 text-right font-medium">Amount</th>
              <th scope="col" className="h-11 w-14 px-5">
                <span className="sr-only">Download</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-neutral-50">
                <td className="whitespace-nowrap px-5 py-4 text-neutral-950">{p.date}</td>
                <td className="px-5 py-4 text-neutral-500">{p.id}</td>
                <td className="px-5 py-4 text-neutral-950">{p.method}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={p.status} />
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right font-medium tabular-nums">{cedis(p.amount)}</td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => onDownload(p)}
                    aria-label={`Download receipt ${p.id}`}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-ocean/10 hover:text-ocean"
                  >
                    <Download size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* List on phones */}
      <ul className="divide-y divide-neutral-100 rounded-2xl border border-neutral-200 sm:hidden">
        {rows.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-4">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium tabular-nums">{cedis(p.amount)}</p>
              <p className="mt-0.5 text-xs text-neutral-500">
                {p.date}, {p.method}
              </p>
            </div>
            <StatusBadge status={p.status} />
            <button
              type="button"
              onClick={() => onDownload(p)}
              aria-label={`Download receipt ${p.id}`}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-neutral-500 hover:bg-ocean/10 hover:text-ocean"
            >
              <Download size={16} />
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/**
 * Payment history.
 * "preview" shows recent payments on the Overview; "full" groups every payment by semester.
 */
export default function PaymentHistory({ variant = "preview" }: { variant?: "preview" | "full" }) {
  const { ready, payments, downloadReceipt } = useDashboard();
  const full = variant === "full";
  if (!ready) return <PaymentsSkeleton full={full} />;

  if (!full) {
    return (
      <section aria-labelledby="payments-title" className={`${panel} p-6`}>
        <PanelHeader
          id="payments-title"
          title="Recent payments"
          subtitle="Download a receipt for any payment."
          action={
            <Link href="/dashboard/payments" className={`${textLink} -mr-2`}>
              View all
              <ArrowRight aria-hidden="true" />
            </Link>
          }
        />
        <div className="mt-6">
          <PaymentsTable rows={payments.slice(0, 3)} onDownload={downloadReceipt} />
        </div>
      </section>
    );
  }

  // Group by semester, newest first, keeping the order payments arrive in
  const groups = new Map<string, Payment[]>();
  for (const p of payments) {
    const term = p.term ?? billing.period;
    groups.set(term, [...(groups.get(term) ?? []), p]);
  }

  return (
    <section aria-labelledby="payments-title" className={`${panel} p-6`}>
      <PanelHeader id="payments-title" title="Payment history" subtitle="Every payment, grouped by semester." />
      <div className="mt-6 space-y-8">
        {[...groups.entries()].map(([term, rows]) => (
          <div key={term}>
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <h3 className="text-sm font-medium text-neutral-800">{term}</h3>
              <p className="text-sm text-neutral-500 tabular-nums">
                {cedis(rows.reduce((sum, p) => sum + p.amount, 0))} paid
              </p>
            </div>
            <PaymentsTable rows={rows} onDownload={downloadReceipt} />
          </div>
        ))}
      </div>
    </section>
  );
}
