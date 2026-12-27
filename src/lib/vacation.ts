/**
 * Vacation stay rules shared by the screens and the mock API, so the price a
 * student sees while choosing dates is the price the server charges.
 */

import type { VacationFee, VacationPeriod, VacationStay, VacationStayStatus } from "@/lib/domain/types";
import { formatDate } from "@/lib/format";

const DAY_MS = 86_400_000;

/** Nights between two ISO dates (the night of `start` up to the morning of `end`). */
export function nightsBetween(start: string, end: string): number {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY_MS);
}

/**
 * Whole weeks at the weekly rate, leftover nights at the daily rate, but
 * leftover nights never cost more than another week would.
 */
export function vacationFee(start: string, end: string, period: Pick<VacationPeriod, "dailyRate" | "weeklyRate">): VacationFee {
  const nights = Math.max(0, nightsBetween(start, end));
  const weeks = Math.floor(nights / 7);
  const days = nights % 7;
  const total = weeks * period.weeklyRate + Math.min(days * period.dailyRate, period.weeklyRate);
  return { nights, weeks, days, total };
}

/** Why these dates can't be booked, or null if they can. Same words as the server. */
export function vacationDatesProblem(start: string, end: string, period: VacationPeriod): string | null {
  if (!start || !end) return "Choose the night you arrive and the day you leave.";
  if (nightsBetween(start, end) < 1) return "The day you leave must be after the day you arrive.";
  if (start < period.opens || end > period.closes) {
    return `Vacation stays run from ${formatDate(period.opens)} to ${formatDate(period.closes)}. Choose dates inside that.`;
  }
  return null;
}

/** Stays that still hold the bed or need someone to act. */
export const ACTIVE_VACATION_STATUSES: VacationStayStatus[] = ["requested", "accepted", "paid", "checked_in"];

export function isActiveStay(stay: Pick<VacationStay, "status">): boolean {
  return ACTIVE_VACATION_STATUSES.includes(stay.status);
}

/** Steps the student and office follow, for progress bars. Declined/cancelled end early. */
export const VACATION_STEPS: { status: VacationStayStatus; label: string }[] = [
  { status: "requested", label: "Requested" },
  { status: "accepted", label: "Accepted" },
  { status: "paid", label: "Paid" },
  { status: "checked_in", label: "Checked in" },
  { status: "checked_out", label: "Checked out" },
];

export const vacationStatusText: Record<VacationStayStatus, string> = {
  requested: "Waiting for the office",
  accepted: "Accepted, waiting for payment",
  declined: "Declined",
  paid: "Paid, ready for your stay",
  checked_in: "Staying now",
  checked_out: "Stay finished",
  cancelled: "Cancelled",
};
