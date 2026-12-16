/**
 * Loading placeholders. Each block shimmers gently (the animation is turned off
 * for visitors who prefer reduced motion). They're hidden from screen readers;
 * wrap a group of them in <LoadingRegion> so the page announces "Loading".
 */

import type { CSSProperties, ReactNode } from "react";

export function Skeleton({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return <div aria-hidden="true" className={`skeleton ${className}`} style={style} />;
}

export function LoadingRegion({
  label = "Loading",
  className = "",
  children,
}: {
  label?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}

/* ---------- Reusable skeleton pieces ---------- */

export function RoomCardSkeleton() {
  return (
    <div>
      <Skeleton className="aspect-[4/5] w-full rounded-3xl sm:rounded-3xl" />
      <div className="mt-3 space-y-2 px-1">
        <Skeleton className="h-4 w-3/4 rounded-full" />
        <Skeleton className="h-3.5 w-1/2 rounded-full" />
        <Skeleton className="h-3.5 w-2/5 rounded-full" />
      </div>
    </div>
  );
}

export function RoomGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <RoomCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function FieldSkeleton({ className = "" }: { className?: string }) {
  return <Skeleton className={`h-11 w-full rounded-full ${className}`} />;
}

/** Placeholder for the login form while it starts up */
export function LoginFormSkeleton() {
  return (
    <LoadingRegion label="Loading the login form" className="mt-8 space-y-4">
      <Skeleton className="h-10 w-44 rounded-full" />
      <FieldSkeleton />
      <FieldSkeleton />
      <Skeleton className="ml-auto h-3 w-28 rounded-full" />
      <Skeleton className="h-11 w-full rounded-full" />
      <Skeleton className="mx-auto h-3 w-8 rounded-full" />
      <FieldSkeleton />
    </LoadingRegion>
  );
}

/** Placeholder for the sign-up flow while it starts up */
export function SignupSkeleton() {
  return (
    <LoadingRegion label="Loading the sign-up form">
      <Skeleton className="h-10 w-72 rounded-2xl" />
      <div className="mt-3 space-y-2">
        <Skeleton className="h-4 w-full rounded-full" />
        <Skeleton className="h-4 w-4/5 rounded-full" />
      </div>
      <div className="mt-8 flex justify-between">
        <Skeleton className="h-4 w-24 rounded-full" />
        <Skeleton className="h-4 w-16 rounded-full" />
      </div>
      <Skeleton className="mt-3 h-2 w-full rounded-full" />
      <div className="mt-8 space-y-4">
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
        <FieldSkeleton />
        <Skeleton className="h-11 w-full rounded-full" />
      </div>
    </LoadingRegion>
  );
}
