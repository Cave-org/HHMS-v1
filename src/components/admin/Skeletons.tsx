/**
 * Loading placeholders for the office screens, sized like what they stand in for.
 */

import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { PageHeaderSkeleton } from "@/components/dashboard/Skeletons";
import { panel } from "@/components/dashboard/ui";

export function StatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className={`${panel} p-5`}>
          <Skeleton className="h-4 w-24 rounded-full" />
          <Skeleton className="mt-4 h-8 w-20 rounded-xl" />
          <Skeleton className="mt-3 h-3.5 w-32 rounded-full" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 6, filters = true }: { rows?: number; filters?: boolean }) {
  return (
    <div className={panel}>
      {filters && (
        <div className="flex flex-wrap items-center gap-2 border-b border-neutral-100 p-4 sm:px-6">
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="ml-auto h-9 w-56 rounded-xl" />
        </div>
      )}
      <div className="divide-y divide-neutral-100">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 px-6 py-4">
            <Skeleton className="h-9 w-9 shrink-0 rounded-full" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-48 max-w-full rounded-full" />
              <Skeleton className="h-3.5 w-32 rounded-full" />
            </div>
            <Skeleton className="hidden h-6 w-24 rounded-full sm:block" />
            <Skeleton className="h-9 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function RoomsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className={`${panel} p-5`}>
          <Skeleton className="h-5 w-24 rounded-full" />
          <Skeleton className="mt-2 h-3.5 w-40 rounded-full" />
          <div className="mt-5 flex gap-2">
            {Array.from({ length: 4 }, (_, j) => (
              <Skeleton key={j} className="h-14 flex-1 rounded-xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className={`${panel} space-y-4 p-6`}>
        <Skeleton className="h-5 w-48 rounded-full" />
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-4/5 rounded-full" />
        <Skeleton className="h-4 w-3/5 rounded-full" />
      </div>
      <div className={`${panel} space-y-3 p-6`}>
        <Skeleton className="h-5 w-32 rounded-full" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
    </div>
  );
}

/** Full-page placeholder used by each office route's loading.tsx. */
export function AdminPageSkeleton({
  label,
  body = "table",
}: {
  label: string;
  body?: "table" | "rooms" | "detail" | "overview";
}) {
  return (
    <LoadingRegion label={label} className="space-y-8">
      <PageHeaderSkeleton actions={body === "rooms" ? 1 : 0} />
      {body === "overview" && (
        <>
          <StatsSkeleton />
          <TableSkeleton rows={4} filters={false} />
        </>
      )}
      {body === "table" && <TableSkeleton />}
      {body === "rooms" && <RoomsSkeleton />}
      {body === "detail" && <DetailSkeleton />}
    </LoadingRegion>
  );
}
