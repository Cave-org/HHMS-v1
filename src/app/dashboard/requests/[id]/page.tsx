import { Suspense } from "react";
import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import RequestDetail from "@/components/dashboard/RequestDetail";
import { RequestsSkeleton } from "@/components/dashboard/Skeletons";

export const metadata: Metadata = { title: "Request | Harmony" };

export default function RequestPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Request details" description="Follow it until it's fixed." />
      {/* RequestDetail reads the id from the URL, so it renders inside its own Suspense boundary. */}
      <Suspense fallback={<RequestsSkeleton full rows={2} />}>
        <RequestDetail />
      </Suspense>
    </div>
  );
}
