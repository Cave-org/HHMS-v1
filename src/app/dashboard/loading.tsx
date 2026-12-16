import { LoadingRegion } from "@/components/ui/Skeleton";

function Block({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`skeleton-neutral ${className}`} />;
}

// Shown inside the dashboard frame while the overview loads
export default function Loading() {
  return (
    <LoadingRegion label="Loading your dashboard" className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <Block className="h-[22px] w-44 rounded-full" />
          <Block className="mt-3 h-9 w-72 max-w-full rounded-xl" />
          <Block className="mt-2.5 h-4 w-56 rounded-full" />
        </div>
        <div className="hidden gap-2 sm:flex">
          <Block className="h-9 w-40 rounded-[26px]" />
          <Block className="h-9 w-28 rounded-[26px]" />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Block className="h-[290px] rounded-3xl" />
        <Block className="h-[290px] rounded-3xl" />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Block key={i} className="h-[70px] rounded-3xl" />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <Block className="h-[320px] rounded-3xl" />
        <Block className="h-[320px] rounded-3xl" />
      </div>

      <Block className="h-[250px] rounded-3xl" />
    </LoadingRegion>
  );
}
