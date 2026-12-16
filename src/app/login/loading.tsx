import { LoginFormSkeleton, Skeleton } from "@/components/ui/Skeleton";

// Shown while the login page loads
export default function Loading() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-12 sm:py-8">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-14">
          <Skeleton className="h-10 w-56 rounded-2xl" />
          <Skeleton className="mt-3 h-4 w-full rounded-full" />
          <LoginFormSkeleton />
        </div>
      </div>
      <div className="hidden p-4 lg:block">
        <Skeleton className="h-full rounded-[28px]" />
      </div>
    </div>
  );
}
