import { Suspense } from "react";
import type { Metadata } from "next";
import RequestAdminDetail from "@/components/admin/RequestAdminDetail";
import { DetailSkeleton } from "@/components/admin/Skeletons";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "Request | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Request" description="Send someone, then keep the student posted." />
      {/* Reads the id from the URL, so it renders inside its own Suspense boundary. */}
      <Suspense fallback={<DetailSkeleton />}>
        <RequestAdminDetail />
      </Suspense>
    </div>
  );
}
