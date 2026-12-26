import type { Metadata } from "next";
import PageHeader from "@/components/dashboard/PageHeader";
import VacationAdminView from "@/components/admin/VacationAdminView";

export const metadata: Metadata = { title: "Vacation stays | Hall office" };

export default function Page() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Vacation stays"
        description="Residents asking to stay over the break. Review, then check them in and out."
      />
      <VacationAdminView />
    </div>
  );
}
