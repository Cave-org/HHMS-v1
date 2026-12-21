import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import PaymentsAdminView from "@/components/admin/PaymentsAdminView";

export const metadata: Metadata = { title: "Payments | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Payments" description="What's been paid, who still owes, and the latest payments." />
      <PaymentsAdminView />
    </div>
  );
}
