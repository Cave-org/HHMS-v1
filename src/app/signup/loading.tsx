import { SignupSkeleton, Skeleton } from "@/components/ui/Skeleton";

// Shown while the sign-up page loads
export default function Loading() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col px-6 py-6 sm:px-12 sm:py-8">
        <div className="flex items-center justify-between">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12">
          <SignupSkeleton />
        </div>
      </div>
      <div className="hidden p-4 lg:block">
        <Skeleton className="h-[calc(100vh-2rem)] rounded-[40px]" />
      </div>
    </div>
  );
}
