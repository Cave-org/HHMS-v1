import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import PaymentsView from "@/components/dashboard/PaymentsView";

export const metadata: Metadata = { title: "Payments | Harmony" };

export default function PaymentsPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Payments" description="Pay your hostel fees and keep every receipt." />
      <PaymentsView />
    </div>
  );
}
