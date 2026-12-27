"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { btn, panel } from "@/components/dashboard/ui";
import { calendarKinds, groupByDate, monthGrid, officeEvents, type CalendarEvent } from "@/lib/calendar";
import { formatDate } from "@/lib/format";
import { useAdmin } from "./AdminStore";
import { TableSkeleton } from "./Skeletons";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Cursor = { year: number; month: number };

function cursorOf(iso: string): Cursor {
  return { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 };
}

function monthLabel({ year, month }: Cursor) {
  return new Date(Date.UTC(year, month, 1)).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
}

function dayLabel(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

function EventRow({ event }: { event: CalendarEvent }) {
  const kind = calendarKinds[event.kind];
  const body = (
    <>
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${kind.dot}`} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{event.title}</span>
        <span className="block text-xs text-neutral-500">
          {kind.label}
          {event.detail ? `. ${event.detail}` : ""}
        </span>
      </span>
      {event.href && <ArrowRight size={15} className="mt-1 shrink-0 text-neutral-400" aria-hidden="true" />}
    </>
  );
  return event.href ? (
    <Link href={event.href} className="-mx-2 flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-neutral-50">
      {body}
    </Link>
  ) : (
    <div className="flex items-start gap-3 py-2.5">{body}</div>
  );
}

export default function CalendarView() {
  const { data, today } = useAdmin();
  // Both start empty and follow `today` until someone moves, so the server never draws its own date.
  const [cursor, setCursor] = useState<Cursor | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  const events = useMemo(() => (data ? officeEvents(data) : []), [data]);
  const byDay = useMemo(() => groupByDate(events), [events]);

  if (!data || !today) return <TableSkeleton filters={false} rows={6} />;

  const view = cursor ?? cursorOf(today);
  const selected = picked ?? today;
  const weeks = monthGrid(view.year, view.month);
  const dayEvents = byDay.get(selected) ?? [];
  const upcoming = events.filter((e) => e.date > today).slice(0, 6);

  function move(by: number) {
    const d = new Date(Date.UTC(view.year, view.month + by, 1));
    setCursor({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
  }

  function pick(date: string, inMonth: boolean) {
    setPicked(date);
    if (!inMonth) setCursor(cursorOf(date));
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className={`${panel} overflow-hidden`} aria-labelledby="month-title">
        <div className="flex flex-wrap items-center gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-6">
          <h2 id="month-title" className="text-lg font-semibold tracking-[-0.02em]" aria-live="polite">
            {monthLabel(view)}
          </h2>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCursor(null);
                setPicked(null);
              }}
              className={`${btn.secondary} h-9 px-3.5`}
            >
              Today
            </button>
            <button type="button" onClick={() => move(-1)} aria-label="Previous month" className={`${btn.ghost} h-9 w-9 px-0`}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Next month" className={`${btn.ghost} h-9 w-9 px-0`}>
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>

        <table className="w-full table-fixed border-collapse">
          <thead>
            <tr>
              {WEEKDAYS.map((d) => (
                <th key={d} scope="col" className="py-2.5 text-center text-xs font-medium text-neutral-500">
                  <abbr title={d} className="no-underline">
                    {d}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weeks.map((week) => (
              <tr key={week[0].date}>
                {week.map(({ date, inMonth }) => {
                  const list = byDay.get(date) ?? [];
                  const isToday = date === today;
                  const isSelected = date === selected;
                  return (
                    <td key={date} className="border-t border-neutral-100 p-0 align-top [&:not(:first-child)]:border-l">
                      <button
                        type="button"
                        onClick={() => pick(date, inMonth)}
                        aria-pressed={isSelected}
                        aria-label={`${dayLabel(date)}${list.length ? `, ${list.length} ${list.length === 1 ? "item" : "items"}` : ""}${isToday ? ", today" : ""}`}
                        className={`flex h-16 w-full flex-col items-stretch gap-1 p-1.5 text-left transition-colors sm:h-28 sm:p-2 ${
                          isSelected ? "bg-ocean/[0.06] ring-2 ring-inset ring-ocean/40" : "hover:bg-neutral-50"
                        } ${inMonth ? "" : "bg-neutral-50/60"}`}
                      >
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums ${
                            isToday ? "bg-ocean font-semibold text-white" : inMonth ? "text-neutral-800" : "text-neutral-400"
                          }`}
                        >
                          {Number(date.slice(8))}
                        </span>
                        {/* Phones: one dot per kind. Wider screens: the first two, by name. */}
                        <span className="flex flex-wrap gap-1 sm:hidden" aria-hidden="true">
                          {[...new Set(list.map((e) => e.kind))].map((k) => (
                            <span key={k} className={`h-1.5 w-1.5 rounded-full ${calendarKinds[k].dot}`} />
                          ))}
                        </span>
                        <span className="hidden min-w-0 flex-col gap-0.5 sm:flex" aria-hidden="true">
                          {list.slice(0, 2).map((e) => (
                            <span key={e.id} className={`truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium ${calendarKinds[e.kind].pill}`}>
                              {e.title}
                            </span>
                          ))}
                          {list.length > 2 && <span className="px-1.5 text-[11px] text-neutral-500">+{list.length - 2} more</span>}
                        </span>
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-neutral-100 px-4 py-3 text-xs text-neutral-600 sm:px-6" aria-label="Key">
          {Object.values(calendarKinds).map((k) => (
            <li key={k.label} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${k.dot}`} aria-hidden="true" />
              {k.label}
            </li>
          ))}
        </ul>
      </section>

      <div className="space-y-6 lg:sticky lg:top-24">
        <section className={`${panel} p-6`} aria-labelledby="day-title" aria-live="polite">
          <h2 id="day-title" className="text-base font-semibold tracking-[-0.01em]">
            {selected === today ? "Today" : dayLabel(selected)}
          </h2>
          {selected === today && <p className="text-sm text-neutral-500">{dayLabel(today)}</p>}
          {dayEvents.length === 0 ? (
            <p className="mt-4 flex items-center gap-2 text-sm text-neutral-500">
              <CalendarDays size={16} aria-hidden="true" />
              Nothing on this day.
            </p>
          ) : (
            <div className="mt-3">
              {dayEvents.map((e) => (
                <EventRow key={e.id} event={e} />
              ))}
            </div>
          )}
        </section>

        <section className={`${panel} p-6`} aria-labelledby="next-title">
          <h2 id="next-title" className="text-base font-semibold tracking-[-0.01em]">
            Coming up
          </h2>
          {upcoming.length === 0 ? (
            <p className="mt-3 text-sm text-neutral-500">Nothing scheduled after today.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <button
                    type="button"
                    onClick={() => pick(e.date, false)}
                    className="-mx-2 flex w-[calc(100%+1rem)] items-start gap-3 rounded-xl px-2 py-2.5 text-left transition-colors hover:bg-neutral-50"
                  >
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${calendarKinds[e.kind].dot}`} aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{e.title}</span>
                      <span className="block text-xs text-neutral-500">{formatDate(e.date)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
