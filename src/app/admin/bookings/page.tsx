import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import BookingsView from "@/components/admin/BookingsView";

export const metadata: Metadata = { title: "Bookings | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader title="Bookings" description="Beds on hold for a deposit, and confirmed bookings." />
      <BookingsView />
    </div>
  );
}
