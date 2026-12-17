import { PageHeaderSkeleton } from "@/components/dashboard/Skeletons";
import BookingSkeleton from "@/components/dashboard/booking/BookingSkeleton";

export default function Loading() {
  return (
    <div className="space-y-8">
      <PageHeaderSkeleton />
      <BookingSkeleton />
    </div>
  );
}
