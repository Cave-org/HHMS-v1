import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import RoomDetails from "@/components/dashboard/RoomDetails";
import { room } from "@/components/dashboard/data";

export const metadata: Metadata = { title: "My room | Harmony" };

export default function RoomPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title={`Room ${room.id}`}
        description={`Block ${room.block}, ${room.floor.toLowerCase()}. ${room.type}, living here since ${room.since}.`}
      />
      <RoomDetails />
    </div>
  );
}
