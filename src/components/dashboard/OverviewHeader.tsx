"use client";

import { Plus, Wallet } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import { billing, student } from "./data";
import PageHeader from "./PageHeader";
import { btn, tag } from "./ui";

export default function OverviewHeader() {
  const { openPay, openReport, balance } = useDashboard();
  return (
    <PageHeader
      eyebrow={<span className={tag}>{billing.period}</span>}
      title={`Welcome back, ${student.firstName}`}
      description="Your room, fees and requests in one place."
      actions={
        <>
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
        </>
      }
    />
  );
}
