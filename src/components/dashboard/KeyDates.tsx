"use client";

import { useMemo } from "react";
import Link from "next/link";
import { calendarKinds, studentKeyDates } from "@/lib/calendar";
import { useDashboard } from "./DashboardStore";
import { PanelHeader } from "./PageHeader";
import { panel } from "./ui";

function dayParts(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return {
    day: d.getUTCDate(),
    month: d.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }),
    weekday: d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" }),
  };
}

/** The next few dates that matter to this student. Hidden when there are none. */
export default function KeyDates() {
  const { data } = useDashboard();
  // Data only arrives in the browser, so this is the student's own today.
  const dates = useMemo(() => (data ? studentKeyDates(data, new Date().toISOString().slice(0, 10)) : []), [data]);

  if (dates.length === 0) return null;

  return (
    <section aria-labelledby="dates-title" className={`${panel} p-6`}>
      <PanelHeader id="dates-title" title="Key dates" subtitle="What's coming up for you." />
      <ol className="mt-4 space-y-1">
        {dates.map((e) => {
          const { day, month, weekday } = dayParts(e.date);
          const inner = (
            <>
              <span className="flex w-11 shrink-0 flex-col items-center rounded-xl bg-neutral-50 py-1.5 leading-none">
                <span className="text-[11px] font-medium text-neutral-500">{month}</span>
                <span className="mt-1 text-lg font-semibold tabular-nums">{day}</span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-sm font-medium">
                  <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${calendarKinds[e.kind].dot}`} aria-hidden="true" />
                  <span className="truncate">{e.title}</span>
                </span>
                <span className="mt-0.5 block text-xs text-neutral-500">
                  {weekday}
                  {e.detail ? `. ${e.detail}` : ""}
                </span>
              </span>
            </>
          );
          return (
            <li key={e.id}>
              {e.href ? (
                <Link href={e.href} className="-mx-2 flex items-center gap-3 rounded-2xl px-2 py-2 transition-colors hover:bg-neutral-50">
                  {inner}
                </Link>
              ) : (
                <div className="flex items-center gap-3 py-2">{inner}</div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
