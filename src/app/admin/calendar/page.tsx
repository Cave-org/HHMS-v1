import type { Metadata } from "next";
import CalendarView from "@/components/admin/CalendarView";
import PageHeader from "@/components/dashboard/PageHeader";

export const metadata: Metadata = { title: "Calendar | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Calendar"
        description="Deadlines, vacation arrivals and departures, repairs and hall events, by day."
      />
      <CalendarView />
    </div>
  );
}
