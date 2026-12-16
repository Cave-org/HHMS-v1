import { LoadingRegion } from "@/components/ui/Skeleton";
import { NoticesSkeleton, PageHeaderSkeleton } from "@/components/dashboard/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading notices" className="space-y-8">
      <PageHeaderSkeleton />
      <NoticesSkeleton full rows={4} />
    </LoadingRegion>
  );
}
