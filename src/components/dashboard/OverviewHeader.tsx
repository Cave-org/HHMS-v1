"use client";

import { Plus, Wallet } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import { billing, student } from "./data";
import { btn } from "./ui";

export default function OverviewHeader() {
  const { openPay, openReport, balance } = useDashboard();
  return (
    <div
      id="overview"
      className="flex scroll-mt-20 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
    >
      <div>
        <span className="inline-flex h-[22px] items-center rounded-full bg-neutral-100 px-2 text-xs font-medium text-neutral-900">
          {billing.period}
        </span>
        <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] text-neutral-950 sm:text-4xl">
          Welcome back, {student.firstName}
        </h1>
        <p className="mt-1.5 text-sm text-neutral-500">
          Your room, fees and requests in one place.
        </p>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={openReport} className={btn.secondary}>
          <Plus aria-hidden="true" />
          Report a problem
        </button>
        {balance > 0 && (
          <button type="button" onClick={openPay} className={btn.primary}>
            <Wallet aria-hidden="true" />
            Pay fees
          </button>
        )}
      </div>
    </div>
  );
}
