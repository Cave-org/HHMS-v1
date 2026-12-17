import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import RoomDetails from "@/components/dashboard/RoomDetails";

export const metadata: Metadata = { title: "My room | Harmony" };

export default function RoomPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="My room" description="Your room, your roommate and how the hall works." />
      <RoomDetails />
    </div>
  );
}
