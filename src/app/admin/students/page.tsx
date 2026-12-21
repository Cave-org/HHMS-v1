import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import StudentsView from "@/components/admin/StudentsView";

export const metadata: Metadata = { title: "Students | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Students" description="Review new sign-ups and look up anyone living in the hall." />
      <StudentsView />
    </div>
  );
}
