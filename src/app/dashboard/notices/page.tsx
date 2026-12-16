import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import Notices from "@/components/dashboard/Notices";

export const metadata: Metadata = { title: "Notices | Harmony" };

export default function NoticesPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Notices" description="News from the hall office and your block." />
      <Notices variant="full" />
    </div>
  );
}
