"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, PlusCircle } from "lucide-react";
import { btn, panel } from "@/components/dashboard/ui";
import { calendarKinds, groupByDate, officeEvents, type CalendarEvent } from "@/lib/calendar";
import { FullScreenCalendar, type MonthCursor } from "@/components/ui/fullscreen-calendar";
import { formatDate } from "@/lib/format";
import { useAdmin } from "./AdminStore";
import { TableSkeleton } from "./Skeletons";

type Cursor = MonthCursor;

function cursorOf(iso: string): Cursor {
  return { year: Number(iso.slice(0, 4)), month: Number(iso.slice(5, 7)) - 1 };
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
    <div className="space-y-6">
      <section className={`${panel} overflow-hidden`} aria-labelledby="month-title">
        <FullScreenCalendar
          items={events.map((e) => ({ id: e.id, date: e.date, title: e.title, meta: calendarKinds[e.kind].label, dot: calendarKinds[e.kind].dot }))}
          today={today}
          selected={selected}
          view={view}
          onSelect={pick}
          onPrevious={() => move(-1)}
          onNext={() => move(1)}
          onToday={() => {
            setCursor(null);
            setPicked(null);
          }}
          action={
            <Link href="/admin/notices" className={`${btn.primary} h-10 w-full gap-2 md:w-auto`}>
              <PlusCircle size={16} aria-hidden="true" />
              Post a notice
            </Link>
          }
          footer={
            <ul className="flex flex-wrap gap-x-5 gap-y-2 px-5 py-4 text-xs text-neutral-600 sm:px-6" aria-label="Key">
              {Object.values(calendarKinds).map((k) => (
                <li key={k.label} className="flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${k.dot}`} aria-hidden="true" />
                  {k.label}
                </li>
              ))}
            </ul>
          }
        />
      </section>

      <div className="grid items-start gap-6 md:grid-cols-2">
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
