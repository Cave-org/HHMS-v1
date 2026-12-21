import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import NoticesAdminView from "@/components/admin/NoticesAdminView";

export const metadata: Metadata = { title: "Notices | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Notices" description="Announcements every student sees on their dashboard." />
      <NoticesAdminView />
    </div>
  );
}
