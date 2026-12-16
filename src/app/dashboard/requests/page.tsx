import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import Requests from "@/components/dashboard/Requests";

export const metadata: Metadata = { title: "Requests | Harmony" };

export default function RequestsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Requests"
        description="Report something broken and follow it until it's fixed."
      />
      <Requests variant="full" />
    </div>
  );
}
