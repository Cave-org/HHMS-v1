import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { PageHeaderSkeleton } from "@/components/dashboard/Skeletons";
import { panel } from "@/components/dashboard/ui";

export default function Loading() {
  return (
    <LoadingRegion label="Loading your vacation stay" className="space-y-8">
      <PageHeaderSkeleton />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className={`${panel} space-y-4 p-6`}>
          <Skeleton className="h-5 w-48 rounded-full" />
          <Skeleton className="h-11 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
        <div className={`${panel} space-y-3 p-6`}>
          <Skeleton className="h-5 w-32 rounded-full" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-11 w-full rounded-full" />
        </div>
      </div>
    </LoadingRegion>
  );
}
