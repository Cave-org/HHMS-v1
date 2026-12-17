"use client";

import Link from "next/link";
import { BedDouble, Plus, Wallet } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import PageHeader from "./PageHeader";
import { PageHeaderSkeleton } from "./Skeletons";
import { btn, tag } from "./ui";

export default function OverviewHeader() {
  const { data, permissions, openPay, openReport } = useDashboard();
  if (!data) return <PageHeaderSkeleton eyebrow actions={2} />;

  return (
    <PageHeader
      eyebrow={<span className={tag}>{data.billing?.period ?? "Welcome to Harmony"}</span>}
      title={`Welcome back, ${data.student.firstName}`}
      description={
        data.room
          ? "Your room, fees and requests in one place."
          : "Everything you need to get settled into your room."
      }
      actions={
        <>
          {permissions.canReport && (
            <button type="button" onClick={openReport} className={btn.secondary}>
              <Plus aria-hidden="true" />
              Report a problem
            </button>
          )}
          {permissions.canBook && (
            <Link href="/dashboard/book" className={btn.primary}>
              <BedDouble aria-hidden="true" />
              Book a room
            </Link>
          )}
          {permissions.canPay && (
            <button type="button" onClick={openPay} className={btn.primary}>
              <Wallet aria-hidden="true" />
              {data.booking?.status === "awaiting_payment" ? "Pay deposit" : "Pay fees"}
            </button>
          )}
        </>
      }
    />
  );
}
