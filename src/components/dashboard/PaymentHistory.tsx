"use client";

import { Download } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import { cedis } from "./data";
import { panel, panelText, panelTitle } from "./ui";

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-900">
      <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
      {status}
    </span>
  );
}

export default function PaymentHistory() {
  const { payments, downloadReceipt } = useDashboard();

  return (
    <section
      id="payments"
      aria-labelledby="payments-title"
      className={`${panel} scroll-mt-20 p-5`}
    >
      <h2 id="payments-title" className={panelTitle}>
        Payment history
      </h2>
      <p className={`mt-0.5 ${panelText}`}>Download a receipt for any payment.</p>

      {/* Table on larger screens */}
      <div className="mt-4 hidden overflow-hidden rounded-2xl border border-neutral-200 sm:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-neutral-200 bg-neutral-50 text-xs text-neutral-500">
            <tr>
              <th scope="col" className="h-10 px-4 font-medium">Date</th>
              <th scope="col" className="h-10 px-4 font-medium">Receipt</th>
              <th scope="col" className="h-10 px-4 font-medium">Paid with</th>
              <th scope="col" className="h-10 px-4 font-medium">Status</th>
              <th scope="col" className="h-10 px-4 text-right font-medium">Amount</th>
              <th scope="col" className="h-10 w-12 px-4">
                <span className="sr-only">Download</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {payments.map((p) => (
              <tr key={p.id} className="transition-colors hover:bg-neutral-50">
                <td className="whitespace-nowrap px-4 py-3 text-neutral-950">{p.date}</td>
                <td className="px-4 py-3 text-neutral-500">{p.id}</td>
                <td className="px-4 py-3 text-neutral-950">{p.method}</td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums">
                  {cedis(p.amount)}
                </td>
                <td className="px-2 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => downloadReceipt(p)}
                    aria-label={`Download receipt ${p.id}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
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
      <ul className="mt-4 divide-y divide-neutral-100 rounded-2xl border border-neutral-200 sm:hidden">
        {payments.map((p) => (
          <li key={p.id} className="flex items-center gap-3 p-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium tabular-nums">{cedis(p.amount)}</p>
              <p className="text-xs text-neutral-500">
                {p.date}, {p.method}
              </p>
            </div>
            <StatusBadge status={p.status} />
            <button
              type="button"
              onClick={() => downloadReceipt(p)}
              aria-label={`Download receipt ${p.id}`}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950"
            >
              <Download size={16} />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
