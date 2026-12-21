import { Suspense } from "react";
import type { Metadata } from "next";
import StudentDetail from "@/components/admin/StudentDetail";
import { DetailSkeleton } from "@/components/admin/Skeletons";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "Student | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Student" description="Check their details, then approve or ask for changes." />
      {/* Reads the id from the URL, so it renders inside its own Suspense boundary. */}
      <Suspense fallback={<DetailSkeleton />}>
        <StudentDetail />
      </Suspense>
    </div>
  );
}
