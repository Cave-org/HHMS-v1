"use client";

import { formatCedis } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import { PanelHeader } from "./PageHeader";
import { FeeBreakdownSkeleton } from "./Skeletons";
import { panel } from "./ui";

/** What the semester's fees are made of, and how much is paid. Render only when billing exists. */
export default function FeeBreakdown() {
  const { data, paid, balance } = useDashboard();
  if (!data) return <FeeBreakdownSkeleton />;
  const billing = data.billing;
  if (!billing) return null;

  return (
    <section aria-labelledby="fees-title" className={`${panel} flex flex-col p-6`}>
      <PanelHeader id="fees-title" title="What you're paying for" subtitle={billing.period} />
      <dl className="mt-6 divide-y divide-neutral-100">
        {billing.breakdown.map((b) => (
          <div key={b.label} className="flex items-center justify-between gap-4 py-3.5 first:pt-0">
            <dt className="text-sm text-neutral-600">{b.label}</dt>
            <dd className="text-sm font-medium tabular-nums">{formatCedis(b.amount)}</dd>
          </div>
        ))}
        <div className="flex items-center justify-between gap-4 py-3.5">
          <dt className="text-sm font-medium">Total</dt>
          <dd className="text-sm font-semibold tabular-nums">{formatCedis(billing.total)}</dd>
        </div>
      </dl>
      <div className="mt-auto grid grid-cols-2 gap-3 pt-4">
        <div className="rounded-2xl bg-mint p-4">
          <p className="text-xs text-emerald-800">Paid so far</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{formatCedis(paid)}</p>
        </div>
        <div className="rounded-2xl bg-aqua/30 p-4">
          <p className="text-xs text-ocean-ink">Left to pay</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{formatCedis(balance)}</p>
        </div>
      </div>
    </section>
  );
}
