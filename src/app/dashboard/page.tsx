import OverviewHeader from "@/components/dashboard/OverviewHeader";
import RoomCard from "@/components/dashboard/RoomCard";
import BalanceCard from "@/components/dashboard/BalanceCard";
import QuickActions from "@/components/dashboard/QuickActions";
import Requests from "@/components/dashboard/Requests";
import Notices from "@/components/dashboard/Notices";
import PaymentHistory from "@/components/dashboard/PaymentHistory";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <OverviewHeader />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <RoomCard />
        <BalanceCard />
      </div>

      <QuickActions />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Requests />
        <Notices />
      </div>

      <PaymentHistory />

      <p className="pt-2 text-center text-xs text-neutral-400">
        Sample data shown. Your real room, payments and requests will appear here.
      </p>
    </div>
  );
}
