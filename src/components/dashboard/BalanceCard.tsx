"use client";

import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { formatCedis, formatDate } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import { BalanceCardSkeleton } from "./Skeletons";

const btnBase =
  "inline-flex h-10 flex-1 items-center justify-center rounded-[26px] px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-white/50";

/** The blue fees card. Render only when the student has billing (a booking). */
export default function BalanceCard({ showHistoryLink = true }: { showHistoryLink?: boolean }) {
  const { data, balance, paid, permissions, openPay } = useDashboard();
  if (!data) return <BalanceCardSkeleton />;
  const { billing, booking } = data;
  if (!billing) return null;

  const pct = Math.min(100, Math.round((paid / billing.total) * 100));
  const settled = balance === 0;
  const depositDue = booking?.status === "awaiting_payment";

  return (
    <section
      aria-labelledby="balance-title"
      className="relative flex flex-col overflow-hidden rounded-3xl bg-ocean p-6 text-white shadow-[0_1px_2px_rgb(54_116_181/0.2),0_16px_32px_-20px_rgb(54_116_181/0.6)]"
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-aqua/30 blur-3xl"
      />

      <div className="relative flex items-start justify-between gap-3">
        <p id="balance-title" className="text-sm font-medium text-white/80">
          {settled ? "Fees for this semester" : depositDue ? "Deposit due" : "Balance due"}
        </p>
        {!settled && (
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-white">
            {formatDate(depositDue && booking ? booking.holdUntil : billing.dueDate)}
          </span>
        )}
      </div>

      {settled ? (
        <p className="relative mt-3 flex items-center gap-2 text-3xl font-semibold tracking-[-0.04em]">
          <CheckCircle2 size={26} className="text-mint" aria-hidden="true" />
          All paid
        </p>
      ) : (
        <p className="relative mt-3 text-[2.5rem] font-semibold leading-none tracking-[-0.05em] tabular-nums">
          {formatCedis(depositDue && booking ? booking.deposit : balance)}
        </p>
      )}
      <p className="relative mt-3 text-sm text-white/80">
        {depositDue
          ? `Then ${formatCedis(Math.max(0, balance - (booking?.deposit ?? 0)))} more by ${formatDate(billing.dueDate)}`
          : `${formatCedis(paid)} of ${formatCedis(billing.total)} paid`}
      </p>

      <div className="relative mt-7">
        <div className="flex justify-between text-xs font-medium text-white/80">
          <span>Paid</span>
          <span>{pct}%</span>
        </div>
        <div
          className="mt-2 h-2 overflow-hidden rounded-full bg-white/20"
          role="progressbar"
          aria-label="Fees paid"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        >
          <div className="h-full rounded-full bg-aqua transition-[width] duration-700 ease-out" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="relative mt-auto flex gap-2.5 pt-7">
        {permissions.canPay && (
          <button type="button" onClick={openPay} className={`${btnBase} bg-white text-ocean hover:bg-mint`}>
            {depositDue ? "Pay deposit" : "Pay now"}
          </button>
        )}
        {showHistoryLink && (
          <Link href="/dashboard/payments" className={`${btnBase} bg-white/15 text-white hover:bg-white/25`}>
            View history
          </Link>
        )}
      </div>
    </section>
  );
}
