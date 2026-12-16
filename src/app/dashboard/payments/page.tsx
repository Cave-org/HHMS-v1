import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import BalanceCard from "@/components/dashboard/BalanceCard";
import FeeBreakdown from "@/components/dashboard/FeeBreakdown";
import PaymentHistory from "@/components/dashboard/PaymentHistory";

export const metadata: Metadata = { title: "Payments | Harmony" };

export default function PaymentsPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Payments" description="Pay your hostel fees and keep every receipt." />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <BalanceCard showHistoryLink={false} />
        <FeeBreakdown />
      </div>
      <PaymentHistory variant="full" />
    </div>
  );
}
