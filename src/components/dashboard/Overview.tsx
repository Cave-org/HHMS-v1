"use client";

import AccountBanner from "./AccountBanner";
import BalanceCard from "./BalanceCard";
import { useDashboard } from "./DashboardStore";
import JourneyCard from "./JourneyCard";
import KeyDates from "./KeyDates";
import Notices from "./Notices";
import OverviewHeader from "./OverviewHeader";
import PaymentHistory from "./PaymentHistory";
import QuickActions from "./QuickActions";
import Requests from "./Requests";
import RoomCard from "./RoomCard";
import { OverviewPageSkeleton } from "./Skeletons";

const twoCol = "grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]";

/** The Overview page. Its layout follows where the student is: settling in, or living here. */
export default function Overview() {
  const { data } = useDashboard();
  if (!data) return <OverviewPageSkeleton />;

  if (data.room) {
    return (
      <div className="space-y-8">
        <OverviewHeader />
        <AccountBanner />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <RoomCard />
          <BalanceCard />
        </div>
        <QuickActions />
        <div className={twoCol}>
          <Requests />
          <div className="space-y-6">
            <KeyDates />
            <Notices />
          </div>
        </div>
        {data.payments.length > 0 && <PaymentHistory />}
        <SampleDataNote />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <OverviewHeader />
      <AccountBanner />
      <div className={twoCol}>
        <JourneyCard />
        <div className="space-y-6">
          {data.billing && <BalanceCard />}
          <KeyDates />
          <Notices />
        </div>
      </div>
      {data.payments.length > 0 && <PaymentHistory />}
      <SampleDataNote />
    </div>
  );
}

function SampleDataNote() {
  return (
    <p className="pt-2 text-center text-xs text-neutral-400">
      Sample data shown. Your real room, payments and requests will appear here.
    </p>
  );
}
