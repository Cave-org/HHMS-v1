import { LoadingRegion } from "@/components/ui/Skeleton";
import {
  BalanceCardSkeleton,
  FeeBreakdownSkeleton,
  PageHeaderSkeleton,
  PaymentsSkeleton,
} from "@/components/dashboard/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading payments" className="space-y-8">
      <PageHeaderSkeleton />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
        <BalanceCardSkeleton />
        <FeeBreakdownSkeleton />
      </div>
      <PaymentsSkeleton full />
    </LoadingRegion>
  );
}
