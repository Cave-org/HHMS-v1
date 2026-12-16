/**
 * Loading placeholders for the dashboard. Each one matches the size and layout of
 * the panel it stands in for, so nothing jumps when the real content arrives.
 * Used by the panels while data loads, and by each page's loading.tsx.
 */

import { LoadingRegion, Skeleton } from "@/components/ui/Skeleton";
import { panel } from "./ui";

/* Bars that sit on the blue balance card */
function OnBlue({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`animate-pulse rounded-full bg-white/20 ${className}`} />;
}

export function PageHeaderSkeleton({ eyebrow = false, actions = 0 }: { eyebrow?: boolean; actions?: number }) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && <Skeleton className="mb-3 h-[22px] w-44 rounded-full" />}
        <Skeleton className="h-9 w-72 max-w-full rounded-xl sm:h-11" />
        <Skeleton className="mt-3 h-4 w-60 max-w-full rounded-full" />
      </div>
      {actions > 0 && (
        <div className="flex gap-2">
          {Array.from({ length: actions }, (_, i) => (
            <Skeleton key={i} className={`h-10 rounded-[26px] ${i === 0 ? "w-40" : "w-28"}`} />
          ))}
        </div>
      )}
    </div>
  );
}

function PanelHeadSkeleton({ action = true }: { action?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Skeleton className="h-5 w-40 rounded-full" />
        <Skeleton className="mt-2 h-4 w-28 rounded-full" />
      </div>
      {action && <Skeleton className="h-8 w-20 rounded-full" />}
    </div>
  );
}

export function RoomCardSkeleton() {
  return (
    <div aria-hidden="true" className={`${panel} overflow-hidden`}>
      <div className="grid h-full sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <Skeleton className="m-2.5 min-h-[220px] rounded-[18px] sm:mr-0" />
        <div className="flex flex-col p-6">
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="mt-2.5 h-7 w-36 rounded-lg" />
          <Skeleton className="mt-2 h-4 w-32 rounded-full" />
          <div className="mt-5 flex flex-wrap gap-2">
            {[20, 16, 14, 20].map((w, i) => (
              <Skeleton key={i} className="h-6 rounded-full" style={{ width: `${w * 4}px` }} />
            ))}
          </div>
          <Skeleton className="mt-6 h-[68px] rounded-2xl" />
          <Skeleton className="mt-4 h-3.5 w-40 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function BalanceCardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col rounded-3xl bg-ocean p-6">
      <div className="flex justify-between">
        <OnBlue className="h-4 w-24" />
        <OnBlue className="h-5 w-24" />
      </div>
      <OnBlue className="mt-4 h-10 w-44" />
      <OnBlue className="mt-3 h-4 w-40" />
      <OnBlue className="mt-8 h-2 w-full" />
      <div className="mt-auto flex gap-2.5 pt-7">
        <OnBlue className="h-10 flex-1" />
        <OnBlue className="h-10 flex-1" />
      </div>
    </div>
  );
}

export function QuickActionsSkeleton() {
  return (
    <div aria-hidden="true" className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className={`${panel} flex items-center gap-3.5 p-5`}>
          <Skeleton className="h-10 w-10 shrink-0 rounded-xl" />
          <div className="flex-1">
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="mt-2 h-3 w-28 max-w-full rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Requests panel: rows with a title, meta line, status pill and tracker. */
export function RequestsSkeleton({ rows = 3, full = false }: { rows?: number; full?: boolean }) {
  return (
    <div aria-hidden="true" className={`${panel} p-6`}>
      <PanelHeadSkeleton />
      {full && (
        <div className="mt-6 flex gap-1.5">
          {[16, 32, 18].map((w, i) => (
            <Skeleton key={i} className="h-9 rounded-full" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
      )}
      <div className="mt-5 divide-y divide-neutral-100">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className={full ? "py-6" : "py-5 first:pt-1"}>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <Skeleton className="h-4 w-56 max-w-full rounded-full" />
                <Skeleton className="mt-2 h-3 w-40 max-w-full rounded-full" />
              </div>
              <Skeleton className="h-5 w-20 rounded-full" />
            </div>
            {full && <Skeleton className="mt-4 h-4 w-72 max-w-full rounded-full" />}
            <div className="mt-4 grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((j) => (
                <Skeleton key={j} className="h-1.5 rounded-full" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Notices panel: a dot, a title and a tag per row. */
export function NoticesSkeleton({ rows = 3, full = false }: { rows?: number; full?: boolean }) {
  return (
    <div aria-hidden="true" className={`${panel} p-6`}>
      <PanelHeadSkeleton />
      {full && (
        <div className="mt-6 flex flex-wrap gap-1.5">
          {[12, 18, 26, 18, 24].map((w, i) => (
            <Skeleton key={i} className="h-9 rounded-full" style={{ width: `${w * 4}px` }} />
          ))}
        </div>
      )}
      <div className={full ? "mt-4 divide-y divide-neutral-100" : "mt-4 space-y-1.5"}>
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className={`flex gap-3 ${full ? "py-6" : "p-4"}`}>
            <Skeleton className="mt-1.5 h-2 w-2 shrink-0 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-52 max-w-full rounded-full" />
              {full && <Skeleton className="mt-3 h-3.5 w-full max-w-[520px] rounded-full" />}
              {full && <Skeleton className="mt-2 h-3.5 w-3/4 max-w-[400px] rounded-full" />}
              <Skeleton className="mt-3 h-5 w-24 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TableSkeleton({ rows }: { rows: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200">
      <div className="flex h-11 items-center gap-6 border-b border-neutral-200 bg-neutral-50 px-5">
        {[10, 14, 16, 12].map((w, i) => (
          <Skeleton key={i} className="h-3 rounded-full" style={{ width: `${w * 4}px` }} />
        ))}
      </div>
      <div className="divide-y divide-neutral-100">
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex h-[57px] items-center justify-between gap-6 px-5">
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="hidden h-4 w-20 rounded-full sm:block" />
            <Skeleton className="hidden h-5 w-24 rounded-full sm:block" />
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Payments: preview shows one table; full shows two semester groups. */
export function PaymentsSkeleton({ full = false }: { full?: boolean }) {
  return (
    <div aria-hidden="true" className={`${panel} p-6`}>
      <PanelHeadSkeleton action={!full} />
      {full ? (
        <div className="mt-6 space-y-8">
          {[2, 2].map((rows, i) => (
            <div key={i}>
              <div className="mb-3 flex justify-between">
                <Skeleton className="h-4 w-44 rounded-full" />
                <Skeleton className="h-4 w-24 rounded-full" />
              </div>
              <TableSkeleton rows={rows} />
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-6">
          <TableSkeleton rows={3} />
        </div>
      )}
    </div>
  );
}

export function FeeBreakdownSkeleton() {
  return (
    <div aria-hidden="true" className={`${panel} flex flex-col p-6`}>
      <PanelHeadSkeleton action={false} />
      <div className="mt-6 divide-y divide-neutral-100">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex justify-between py-3.5 first:pt-0">
            <Skeleton className="h-4 w-40 rounded-full" />
            <Skeleton className="h-4 w-20 rounded-full" />
          </div>
        ))}
      </div>
      <div className="mt-auto grid grid-cols-2 gap-3 pt-4">
        <Skeleton className="h-[76px] rounded-2xl" />
        <Skeleton className="h-[76px] rounded-2xl" />
      </div>
    </div>
  );
}

export function RoomDetailsSkeleton() {
  return (
    <div aria-hidden="true" className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <div className={`${panel} overflow-hidden`}>
          <Skeleton className="m-2.5 aspect-[16/8] rounded-[18px]" />
          <div className="grid grid-cols-2 gap-x-6 gap-y-5 p-6 pt-4 sm:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i}>
                <Skeleton className="h-3 w-16 rounded-full" />
                <Skeleton className="mt-2 h-4 w-28 rounded-full" />
              </div>
            ))}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <div key={i} className={`${panel} p-6`}>
              <PanelHeadSkeleton action={false} />
              <div className="mt-5 space-y-3.5">
                {[0, 1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-4 w-full rounded-full" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="space-y-6">
        <div className={`${panel} p-6`}>
          <Skeleton className="h-5 w-24 rounded-full" />
          <div className="mt-5 flex items-center gap-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="flex-1">
              <Skeleton className="h-4 w-32 rounded-full" />
              <Skeleton className="mt-2 h-3.5 w-44 max-w-full rounded-full" />
            </div>
          </div>
        </div>
        <div className={`${panel} p-6`}>
          <PanelHeadSkeleton action={false} />
          <div className="mt-5 flex gap-2">
            <Skeleton className="h-10 w-40 rounded-[26px]" />
            <Skeleton className="h-10 w-32 rounded-[26px]" />
          </div>
        </div>
        <Skeleton className="h-[230px] rounded-3xl" />
      </div>
    </div>
  );
}

export function SidebarBalanceSkeleton() {
  return (
    <div aria-hidden="true" className="mt-auto rounded-2xl border border-ocean/15 bg-aqua/25 p-4">
      <div className="flex justify-between">
        <div className="h-3.5 w-20 animate-pulse rounded-full bg-white/80" />
        <div className="h-5 w-16 animate-pulse rounded-full bg-white/80" />
      </div>
      <div className="mt-2.5 h-6 w-28 animate-pulse rounded-lg bg-white/80" />
      <div className="mt-3 h-1.5 w-full animate-pulse rounded-full bg-white/80" />
      <div className="mt-3.5 flex items-center justify-between">
        <div className="h-3.5 w-24 animate-pulse rounded-full bg-white/80" />
        <div className="h-8 w-20 animate-pulse rounded-full bg-white/80" />
      </div>
    </div>
  );
}

/* ---------- Whole-page skeletons for each route's loading.tsx ---------- */

export function OverviewPageSkeleton() {
  return (
    <LoadingRegion label="Loading your dashboard" className="space-y-8">
      <PageHeaderSkeleton eyebrow actions={2} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <RoomCardSkeleton />
        <BalanceCardSkeleton />
      </div>
      <QuickActionsSkeleton />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <RequestsSkeleton />
        <NoticesSkeleton />
      </div>
      <PaymentsSkeleton />
    </LoadingRegion>
  );
}
