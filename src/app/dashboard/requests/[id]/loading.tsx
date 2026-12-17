import { PageHeaderSkeleton, RequestsSkeleton } from "@/components/dashboard/Skeletons";

export default function Loading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <RequestsSkeleton full rows={2} />
    </div>
  );
}
