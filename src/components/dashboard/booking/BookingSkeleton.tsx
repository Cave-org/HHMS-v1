import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { panel } from "../ui";

export default function BookingSkeleton() {
  return (
    <LoadingRegion label="Loading rooms" className="space-y-6">
      <div className="flex gap-6">
        {[0, 1, 2].map((i) => (
          <Skeleton key={i} className="h-7 w-32 rounded-full" />
        ))}
      </div>
      <div className={`${panel} p-6`}>
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="mt-2 h-4 w-64 max-w-full rounded-full" />
        <div className="mt-6 flex gap-1.5">
          {[12, 16, 26, 26].map((w, i) => (
            <Skeleton key={i} className="h-9 rounded-full" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="overflow-hidden rounded-2xl border border-neutral-200">
              <Skeleton className="aspect-[16/10] rounded-none" />
              <div className="p-4">
                <Skeleton className="h-4 w-28 rounded-full" />
                <Skeleton className="mt-2 h-3.5 w-36 rounded-full" />
                <Skeleton className="mt-4 h-5 w-40 rounded-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </LoadingRegion>
  );
}
