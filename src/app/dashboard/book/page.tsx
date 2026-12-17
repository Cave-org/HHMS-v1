import { Suspense } from "react";
import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import BookingFlow from "@/components/dashboard/booking/BookingFlow";
import BookingSkeleton from "@/components/dashboard/booking/BookingSkeleton";

export const metadata: Metadata = { title: "Book a room | Harmony" };

export default function BookPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Book a room" description="Pick a room and a bed for the semester. We'll hold it while you pay the deposit." />
      {/* BookingFlow reads ?room= from the URL, so it needs its own Suspense boundary. */}
      <Suspense fallback={<BookingSkeleton />}>
        <BookingFlow />
      </Suspense>
    </div>
  );
}
