"use client";

import { CheckCircle2 } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import { billing, cedis } from "./data";
import { btn } from "./ui";

export default function BalanceCard() {
  const { balance, paid, openPay } = useDashboard();
  const pct = Math.min(100, Math.round((paid / billing.total) * 100));
  const settled = balance === 0;

  return (
    <section
      aria-labelledby="balance-title"
      className="flex flex-col rounded-3xl bg-accent-soft p-5 shadow-panel"
    >
      <div className="flex items-start justify-between gap-3">
        <p id="balance-title" className="text-sm font-medium text-neutral-700">
          {settled ? "Fees for this semester" : "Balance due"}
        </p>
        {!settled && (
          <span className="rounded-full bg-white/70 px-2 py-0.5 text-xs font-medium text-neutral-900">
            {billing.dueDate}
          </span>
        )}
      </div>

      {settled ? (
        <p className="mt-2 flex items-center gap-2 text-3xl font-semibold tracking-[-0.04em]">
          <CheckCircle2 size={26} className="text-ok" aria-hidden="true" />
          All paid
        </p>
      ) : (
        <p className="mt-2 text-[2.5rem] font-semibold leading-none tracking-[-0.05em] text-neutral-950">
          {cedis(balance)}
        </p>
      )}
      <p className="mt-2 text-sm text-neutral-700">
        {cedis(paid)} of {cedis(billing.total)} paid
      </p>

      <div className="mt-6">
        <div className="flex justify-between text-xs font-medium text-neutral-700">
          <span>Paid</span>
          <span>{pct}%</span>
        </div>
        <div
          className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/60"
          role="progressbar"
          aria-label="Fees paid"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        >
          <div
            className="h-full rounded-full bg-neutral-950 transition-[width] duration-700 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      <div className="mt-auto flex gap-2 pt-6">
        {!settled && (
          <button type="button" onClick={openPay} className={`${btn.primary} flex-1`}>
            Pay now
          </button>
        )}
        <a
          href="#payments"
          onClick={(e) => {
            e.preventDefault();
            document.getElementById("payments")?.scrollIntoView({ behavior: "smooth" });
          }}
          className={`${btn.secondary} flex-1 bg-white/70 hover:bg-white`}
        >
          View history
        </a>
      </div>
    </section>
  );
}
