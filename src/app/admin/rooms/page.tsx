import type { Metadata } from "next";
import RoomsView from "@/components/admin/RoomsView";

export const metadata: Metadata = { title: "Rooms | Hall office" };

export default function Page() {
  return <RoomsView />;
}
