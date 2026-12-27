/**
 * Calendar views built from data the app already has: fee deadlines, booking
 * holds, vacation stays, repairs and dated notices. Nothing here is stored on
 * its own, so the calendar can't drift out of date.
 */

import type { AdminSnapshot } from "@/lib/domain/admin";
import type { DashboardSnapshot } from "@/lib/domain/types";
import { formatCedis } from "@/lib/format";

export type CalendarKind = "fees" | "hold" | "arrival" | "departure" | "repair" | "notice" | "vacation";

export type CalendarEvent = {
  id: string;
  /** ISO date. */
  date: string;
  kind: CalendarKind;
  title: string;
  detail?: string;
  /** Where to go to act on it. */
  href?: string;
};

export const calendarKinds: Record<CalendarKind, { label: string; dot: string; pill: string }> = {
  fees: { label: "Fees due", dot: "bg-ocean", pill: "bg-ocean/10 text-ocean-ink" },
  hold: { label: "Deposit deadline", dot: "bg-amber-500", pill: "bg-amber-50 text-amber-900" },
  arrival: { label: "Vacation arrival", dot: "bg-emerald-600", pill: "bg-emerald-50 text-emerald-900" },
  departure: { label: "Vacation departure", dot: "bg-emerald-300", pill: "bg-emerald-50/60 text-emerald-800" },
  repair: { label: "Repair reported", dot: "bg-red-500", pill: "bg-red-50 text-red-800" },
  notice: { label: "Hall event", dot: "bg-violet-500", pill: "bg-violet-50 text-violet-900" },
  vacation: { label: "Vacation period", dot: "bg-neutral-400", pill: "bg-neutral-100 text-neutral-700" },
};

const byDate = (a: CalendarEvent, b: CalendarEvent) => a.date.localeCompare(b.date);

/** Everything the hall office should see on the calendar. */
export function officeEvents(data: AdminSnapshot): CalendarEvent[] {
  const events: CalendarEvent[] = [
    { id: "fees", date: data.dueDate, kind: "fees", title: "Semester fees due", detail: data.period, href: "/admin/payments" },
  ];

  for (const b of data.bookings) {
    if (b.status !== "awaiting_payment") continue;
    events.push({
      id: `hold-${b.id}`,
      date: b.holdUntil,
      kind: "hold",
      title: `Deposit due: ${b.student.name}`,
      detail: `Room ${b.roomId}, ${b.bedLabel}. The bed is released if unpaid.`,
      href: "/admin/bookings",
    });
  }

  for (const v of data.vacationStays) {
    if (!["accepted", "paid", "checked_in", "checked_out"].includes(v.status)) continue;
    const where = `Room ${v.roomId}, ${v.bedLabel}`;
    events.push(
      { id: `in-${v.id}`, date: v.startDate, kind: "arrival", title: `Arrives: ${v.student.name}`, detail: `${where}, vacation stay`, href: "/admin/vacation" },
      { id: `out-${v.id}`, date: v.endDate, kind: "departure", title: `Leaves: ${v.student.name}`, detail: `${where}, vacation stay`, href: "/admin/vacation" },
    );
  }

  for (const r of data.requests) {
    if (r.status !== "open" && r.status !== "in_progress") continue;
    events.push({
      id: `repair-${r.id}`,
      date: r.createdAt.slice(0, 10),
      kind: "repair",
      title: `${r.urgent ? "Urgent: " : ""}${r.title}`,
      detail: `${r.roomId ? `Room ${r.roomId}` : "No room"}, ${r.assignee ? `with ${r.assignee}` : "not assigned"}`,
      href: `/admin/requests/${encodeURIComponent(r.id)}`,
    });
  }

  for (const n of data.notices) {
    if (!n.eventDate) continue;
    events.push({ id: `notice-${n.id}`, date: n.eventDate, kind: "notice", title: n.title, detail: n.body, href: "/admin/notices" });
  }

  if (data.vacation) {
    events.push(
      { id: "vac-open", date: data.vacation.opens, kind: "vacation", title: `${data.vacation.name} begins` },
      { id: "vac-close", date: data.vacation.closes, kind: "vacation", title: `${data.vacation.name} ends` },
    );
  }

  return events.sort(byDate);
}

/**
 * The few dates that matter to one student, from today on, soonest first.
 * `today` is an ISO date.
 */
export function studentKeyDates(data: DashboardSnapshot, today: string, limit = 5): CalendarEvent[] {
  const events: CalendarEvent[] = [];

  if (data.booking?.status === "awaiting_payment") {
    events.push({
      id: "hold",
      date: data.booking.holdUntil,
      kind: "hold",
      title: "Pay your deposit",
      detail: `${formatCedis(data.booking.deposit)} keeps Room ${data.booking.roomId}, ${data.booking.bedLabel}.`,
      href: "/dashboard/payments",
    });
  }

  const paid = data.payments
    .filter((p) => p.status === "Successful" && data.billing && p.term === data.billing.period)
    .reduce((sum, p) => sum + p.amount, 0);
  if (data.billing && data.billing.total - paid > 0) {
    events.push({
      id: "fees",
      date: data.billing.dueDate,
      kind: "fees",
      title: "Semester fees due",
      detail: `${formatCedis(data.billing.total - paid)} left to pay.`,
      href: "/dashboard/payments",
    });
  }

  for (const v of data.vacationStays) {
    if (v.status === "accepted" || v.status === "paid") {
      events.push({
        id: `in-${v.id}`,
        date: v.startDate,
        kind: "arrival",
        title: v.status === "paid" ? "Vacation stay starts" : "Vacation stay starts (pay to confirm)",
        detail: "Check in at the hall office.",
        href: "/dashboard/vacation",
      });
    }
    if (v.status === "paid" || v.status === "checked_in") {
      events.push({ id: `out-${v.id}`, date: v.endDate, kind: "departure", title: "Vacation stay ends", detail: "Check out at the hall office.", href: "/dashboard/vacation" });
    }
  }

  for (const n of data.notices) {
    if (n.eventDate) events.push({ id: `notice-${n.id}`, date: n.eventDate, kind: "notice", title: n.title, href: "/dashboard/notices" });
  }

  return events.filter((e) => e.date >= today).sort(byDate).slice(0, limit);
}

/* ---------- Month grid ---------- */

/** ISO date for a UTC year, month (0-11) and day. */
export function isoDate(year: number, month: number, day: number): string {
  return new Date(Date.UTC(year, month, day)).toISOString().slice(0, 10);
}

/**
 * The weeks to draw for a month, Monday first, padded with days from the
 * months either side so every week has seven days.
 */
export function monthGrid(year: number, month: number): { date: string; inMonth: boolean }[][] {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells = Math.ceil((offset + daysInMonth) / 7) * 7;
  const weeks: { date: string; inMonth: boolean }[][] = [];
  for (let i = 0; i < cells; i++) {
    const day = i - offset + 1;
    const date = isoDate(year, month, day);
    if (i % 7 === 0) weeks.push([]);
    weeks[weeks.length - 1].push({ date, inMonth: day >= 1 && day <= daysInMonth });
  }
  return weeks;
}

export function groupByDate(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const map = new Map<string, CalendarEvent[]>();
  for (const e of events) map.set(e.date, [...(map.get(e.date) ?? []), e]);
  return map;
}
