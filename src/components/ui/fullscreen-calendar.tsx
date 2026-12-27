"use client";

import { useEffect, useRef, type KeyboardEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { monthGrid } from "@/lib/calendar";
import { cn } from "@/lib/utils";

/** One thing on one day. Dates are ISO strings ("2027-01-15") so time zones can't shift them. */
export type CalendarItem = {
  id: string;
  date: string;
  title: string;
  /** Second line on the card, e.g. the kind of date. */
  meta?: string;
  /** Tailwind background class for the item's colour dot. */
  dot?: string;
};

export type MonthCursor = { year: number; month: number };

type FullScreenCalendarProps = {
  items: CalendarItem[];
  /** ISO date of today. */
  today: string;
  /** ISO date of the chosen day. */
  selected: string;
  view: MonthCursor;
  onSelect: (date: string, inMonth: boolean) => void;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  /** Optional button on the right of the header, like "Post a notice". */
  action?: ReactNode;
  /** Shown under the grid, e.g. a colour key. */
  footer?: ReactNode;
};

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const utc = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  utc(iso).toLocaleDateString("en-GB", { ...opts, timeZone: "UTC" });

/**
 * Month calendar: today badge, month title with its date range, previous /
 * Today / next, then the grid. Cards on wide screens, dots on phones.
 * It holds no state: the page decides the month and the chosen day.
 */
export function FullScreenCalendar({
  items,
  today,
  selected,
  view,
  onSelect,
  onPrevious,
  onNext,
  onToday,
  action,
  footer,
}: FullScreenCalendarProps) {
  const weeks = monthGrid(view.year, view.month);
  const first = new Date(Date.UTC(view.year, view.month, 1)).toISOString().slice(0, 10);
  const last = new Date(Date.UTC(view.year, view.month + 1, 0)).toISOString().slice(0, 10);

  // Arrow keys move the chosen day; focus follows it once the grid redraws.
  const gridRef = useRef<HTMLDivElement>(null);
  const moveFocus = useRef(false);
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    gridRef.current?.querySelector<HTMLButtonElement>(`[data-date="${selected}"]`)?.focus();
  }, [selected, view.year, view.month]);

  function onGridKey(e: KeyboardEvent<HTMLDivElement>) {
    const step: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const d = utc(tabDate);
    if (e.key in step) d.setUTCDate(d.getUTCDate() + step[e.key]);
    else if (e.key === "PageUp" || e.key === "PageDown") d.setUTCMonth(d.getUTCMonth() + (e.key === "PageUp" ? -1 : 1));
    else if (e.key === "Home" || e.key === "End") d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7) + (e.key === "End" ? 6 : 0));
    else return;
    e.preventDefault();
    const next = d.toISOString().slice(0, 10);
    const inMonth = d.getUTCFullYear() === view.year && d.getUTCMonth() === view.month;
    moveFocus.current = true;
    onSelect(next, inMonth);
  }

  // The one day reachable with Tab: the chosen day if it's on screen, else the 1st.
  const tabDate = weeks.flat().some((d) => d.date === selected) ? selected : first;

  const byDay = new Map<string, CalendarItem[]>();
  for (const item of items) byDay.set(item.date, [...(byDay.get(item.date) ?? []), item]);

  return (
    <div className="flex flex-1 flex-col">
      {/* Header */}
      <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="hidden w-16 shrink-0 flex-col items-center rounded-xl border border-neutral-200 bg-neutral-50 p-0.5 md:flex" aria-hidden="true">
            <span className="p-1 text-[11px] font-medium uppercase tracking-wide text-neutral-500">
              {fmt(today, { month: "short" })}
            </span>
            <span className="flex w-full items-center justify-center rounded-[10px] border border-neutral-200 bg-white py-0.5 text-lg font-semibold tabular-nums">
              {Number(today.slice(8))}
            </span>
          </div>
          <div className="min-w-0">
            <h2 id="month-title" aria-live="polite" className="text-lg font-semibold tracking-[-0.02em]">
              {fmt(first, { month: "long", year: "numeric" })}
            </h2>
            <p className="text-sm text-neutral-500">
              {fmt(first, { day: "numeric", month: "short", year: "numeric" })} to{" "}
              {fmt(last, { day: "numeric", month: "short", year: "numeric" })}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
          <div className="inline-flex w-full -space-x-px rounded-xl shadow-[0_1px_2px_rgb(0_0_0/0.04)] md:w-auto">
            <button
              type="button"
              onClick={onPrevious}
              aria-label="Previous month"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-s-xl border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 focus-visible:z-10"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToday}
              className="h-10 w-full border border-neutral-200 bg-white px-4 text-sm font-medium transition-colors hover:bg-neutral-50 focus-visible:z-10 md:w-auto"
            >
              Today
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="Next month"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-e-xl border border-neutral-200 bg-white text-neutral-700 transition-colors hover:bg-neutral-50 focus-visible:z-10"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
          {action && (
            <>
              <span className="hidden h-6 w-px bg-neutral-200 md:block" aria-hidden="true" />
              {action}
            </>
          )}
        </div>
      </div>

      {/* Weekdays */}
      <div className="grid grid-cols-7 border-y border-neutral-200 bg-neutral-50/60 text-center text-xs font-medium text-neutral-500 lg:text-left">
        {WEEKDAYS.map((d, i) => (
          <div key={d} className={cn("py-2.5 lg:px-3", i < 6 && "border-r border-neutral-200")}>
            {d}
          </div>
        ))}
      </div>

      {/* Days */}
      <div ref={gridRef} onKeyDown={onGridKey} className="grid grid-cols-7 text-xs">
        {weeks.flat().map(({ date, inMonth }, i) => {
          const list = byDay.get(date) ?? [];
          const isToday = date === today;
          const isSelected = date === selected;
          const label = `${fmt(date, { weekday: "long", day: "numeric", month: "long" })}${
            list.length ? `, ${list.length} ${list.length === 1 ? "item" : "items"}` : ""
          }${isToday ? ", today" : ""}`;
          return (
            <button
              key={date}
              type="button"
              onClick={() => onSelect(date, inMonth)}
              aria-pressed={isSelected}
              data-date={date}
              tabIndex={date === tabDate ? 0 : -1}
              aria-label={label}
              className={cn(
                "relative flex h-14 flex-col border-b border-neutral-200 p-1.5 text-left transition-colors focus-visible:z-10 sm:h-16 lg:h-[120px] lg:gap-2 lg:p-3",
                i % 7 !== 6 && "border-r",
                inMonth ? "bg-white hover:bg-neutral-50" : "bg-neutral-50/70 text-neutral-400 hover:bg-neutral-100/70",
                isSelected && "bg-ocean/[0.05] hover:bg-ocean/[0.08]",
              )}
            >
              <span className="flex items-center justify-end lg:justify-start">
                <time
                  dateTime={date}
                  className={cn(
                    "flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums lg:-ml-1 lg:-mt-0.5 lg:h-7 lg:w-7 lg:text-[13px]",
                    inMonth && !isSelected && !isToday && "text-neutral-800",
                    isToday && "bg-ocean font-semibold text-white",
                    isSelected && !isToday && "bg-neutral-900 font-semibold text-white",
                  )}
                >
                  {Number(date.slice(8))}
                </time>
              </span>

              {/* Phones and tablets: one dot per item */}
              {list.length > 0 && (
                <span className="mt-auto flex flex-wrap-reverse gap-1 lg:hidden" aria-hidden="true">
                  {list.slice(0, 4).map((item) => (
                    <span key={item.id} className={cn("h-1.5 w-1.5 rounded-full", item.dot ?? "bg-neutral-400")} />
                  ))}
                </span>
              )}

              {/* Wide screens: the first item as a card, then a count */}
              {list.length > 0 && (
                <span className="hidden min-h-0 flex-1 flex-col gap-1.5 lg:flex" aria-hidden="true">
                  <span className="flex flex-col gap-1 rounded-lg border border-neutral-200 bg-neutral-50/80 px-2.5 py-2 leading-tight">
                    <span className="flex min-w-0 items-center gap-1.5 font-medium text-neutral-900">
                      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", list[0].dot ?? "bg-neutral-400")} />
                      <span className="truncate">{list[0].title}</span>
                    </span>
                    {list[0].meta && <span className="truncate text-neutral-500">{list[0].meta}</span>}
                  </span>
                  {list.length > 1 && <span className="px-0.5 text-neutral-500">+ {list.length - 1} more</span>}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {footer}
    </div>
  );
}
