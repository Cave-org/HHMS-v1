import { LoadingRegion, RoomGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

// Shown while the home page loads
export default function Loading() {
  return (
    <LoadingRegion label="Loading Harmony" className="flex-1">
      {/* Header */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
        <Skeleton className="h-7 w-32 rounded-full" />
        <div className="hidden gap-6 md:flex">
          <Skeleton className="h-4 w-14 rounded-full" />
          <Skeleton className="h-4 w-24 rounded-full" />
          <Skeleton className="h-4 w-16 rounded-full" />
          <Skeleton className="h-4 w-12 rounded-full" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="hidden h-9 w-20 rounded-full md:block" />
          <Skeleton className="h-9 w-28 rounded-full" />
        </div>
      </div>

      {/* Hero */}
      <div className="mx-auto max-w-7xl px-5 pt-14 sm:px-8 sm:pt-20">
        <div className="flex flex-col items-center">
          <Skeleton className="h-4 w-56 rounded-full" />
          <Skeleton className="mt-6 h-12 w-full max-w-2xl rounded-2xl sm:h-16" />
          <Skeleton className="mt-3 h-12 w-4/5 max-w-xl rounded-2xl sm:h-16" />
          <Skeleton className="mt-6 h-4 w-full max-w-md rounded-full" />
          <Skeleton className="mt-2 h-4 w-3/4 max-w-sm rounded-full" />
          <Skeleton className="mt-10 h-[76px] w-full max-w-[60rem] rounded-2xl" />
        </div>
        <Skeleton className="mt-12 h-[380px] w-full rounded-[28px] sm:h-[520px] lg:h-[600px]" />
      </div>

      {/* Rooms */}
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-20 sm:px-8 sm:pt-28">
        <Skeleton className="h-9 w-80 max-w-full rounded-2xl" />
        <Skeleton className="mt-3 h-4 w-64 rounded-full" />
        <div className="mt-8 flex gap-2">
          {["w-24", "w-16", "w-24", "w-24", "w-20"].map((w, i) => (
            <Skeleton key={i} className={`h-9 rounded-full ${w}`} />
          ))}
        </div>
        <div className="mt-8">
          <RoomGridSkeleton />
        </div>
      </div>
    </LoadingRegion>
  );
}
