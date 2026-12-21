import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import RequestsAdminView from "@/components/admin/RequestsAdminView";

export const metadata: Metadata = { title: "Requests | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Requests" description="Repairs students have reported. Assign them and post updates." />
      <RequestsAdminView />
    </div>
  );
}
