import { LoadingRegion } from "@/components/ui/Skeleton";
import { PageHeaderSkeleton, RoomDetailsSkeleton } from "@/components/dashboard/Skeletons";

export default function Loading() {
  return (
    <LoadingRegion label="Loading your room" className="space-y-8">
      <PageHeaderSkeleton />
      <RoomDetailsSkeleton />
    </LoadingRegion>
  );
}
