"use client";

import Link from "next/link";
import { Wallet } from "lucide-react";
import BalanceCard from "./BalanceCard";
import { useDashboard } from "./DashboardStore";
import EmptyState from "./EmptyState";
import FeeBreakdown from "./FeeBreakdown";
import PaymentHistory from "./PaymentHistory";
import { BalanceCardSkeleton, FeeBreakdownSkeleton, PaymentsSkeleton } from "./Skeletons";
import { btn } from "./ui";

/** The Payments page body: fees and history once there's a booking, guidance before that. */
export default function PaymentsView() {
  const { data, permissions } = useDashboard();

  if (!data) {
    return (
      <>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
          <BalanceCardSkeleton />
          <FeeBreakdownSkeleton />
        </div>
        <PaymentsSkeleton full />
      </>
    );
  }

  if (!data.billing) {
    return (
      <>
        <EmptyState
          icon={Wallet}
          title="No fees to pay yet"
          text="Your fees appear here once you've booked a room for the semester. You can pay in parts with Mobile Money or a card."
          action={
            permissions.canBook ? (
              <Link href="/dashboard/book" className={btn.primary}>
                Book a room
              </Link>
            ) : undefined
          }
        />
        {data.payments.length > 0 && <PaymentHistory variant="full" />}
      </>
    );
  }

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <BalanceCard showHistoryLink={false} />
        <FeeBreakdown />
      </div>
      <PaymentHistory variant="full" />
    </>
  );
}
