import { LoadingRegion } from "@/components/ui/Skeleton";
import { PageHeaderSkeleton, RequestsSkeleton } from "@/components/dashboard/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading your requests" className="space-y-8">
      <PageHeaderSkeleton />
      <RequestsSkeleton full rows={4} />
    </LoadingRegion>
  );
}
