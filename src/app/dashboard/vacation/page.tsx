import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import VacationStay from "@/components/dashboard/vacation/VacationStay";

export const metadata: Metadata = { title: "Vacation stay | Harmony" };

export default function VacationPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Vacation stay"
        description="Staying on for an internship, resits or because home is far? Ask to keep your room over the break."
      />
      <VacationStay />
    </div>
  );
}
