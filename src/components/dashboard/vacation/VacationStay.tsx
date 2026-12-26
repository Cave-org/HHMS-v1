"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarRange, Check, Loader2, Palmtree, Wallet } from "lucide-react";
import ConfirmDialog from "@/components/admin/ConfirmDialog";
import EmptyState from "@/components/dashboard/EmptyState";
import { PanelHeader } from "@/components/dashboard/PageHeader";
import { btn, input, option, panel } from "@/components/dashboard/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { errorMessage } from "@/lib/api";
import type { VacationFee, VacationPeriod, VacationStay as Stay } from "@/lib/domain/types";
import { formatCedis, formatDate, formatDateTime } from "@/lib/format";
import { fieldErrors } from "@/lib/validation/common";
import { VACATION_REASONS, vacationRequestSchema } from "@/lib/validation/schemas";
import {
  VACATION_STEPS,
  isActiveStay,
  vacationDatesProblem,
  vacationFee,
  vacationStatusText,
} from "@/lib/vacation";
import { useDashboard } from "../DashboardStore";

/* ---------- Shared pieces ---------- */

export function FeeLines({ fee, period }: { fee: VacationFee; period: Pick<VacationPeriod, "dailyRate" | "weeklyRate"> }) {
  const leftover = Math.min(fee.days * period.dailyRate, period.weeklyRate);
  const capped = fee.days * period.dailyRate > period.weeklyRate;
  return (
    <dl className="space-y-1.5 text-sm">
      {fee.weeks > 0 && (
        <div className="flex justify-between gap-4">
          <dt className="text-neutral-500">
            {fee.weeks} {fee.weeks === 1 ? "week" : "weeks"} × {formatCedis(period.weeklyRate)}
          </dt>
          <dd className="tabular-nums">{formatCedis(fee.weeks * period.weeklyRate)}</dd>
        </div>
      )}
      {fee.days > 0 && (
        <div className="flex justify-between gap-4">
          <dt className="text-neutral-500">
            {capped
              ? `${fee.days} more nights, charged as a week`
              : `${fee.days} ${fee.days === 1 ? "night" : "nights"} × ${formatCedis(period.dailyRate)}`}
          </dt>
          <dd className="tabular-nums">{formatCedis(leftover)}</dd>
        </div>
      )}
      <div className="flex justify-between gap-4 border-t border-neutral-100 pt-2 font-medium">
        <dt>Total for {fee.nights} {fee.nights === 1 ? "night" : "nights"}</dt>
        <dd className="tabular-nums">{formatCedis(fee.total)}</dd>
      </div>
    </dl>
  );
}

/** Where a stay is in requested → accepted → paid → checked in → checked out. */
export function StaySteps({ stay }: { stay: Pick<Stay, "status"> }) {
  const ended = stay.status === "declined" || stay.status === "cancelled";
  const reached = VACATION_STEPS.findIndex((s) => s.status === stay.status);
  return (
    <ol className="grid grid-cols-5 gap-1.5" aria-label="Progress">
      {VACATION_STEPS.map((step, i) => {
        const done = !ended && i <= reached;
        return (
          <li key={step.status} aria-current={i === reached && !ended ? "step" : undefined}>
            <span className={`block h-1.5 rounded-full ${done ? "bg-ocean" : "bg-neutral-200"}`} />
            <span className={`mt-1.5 block text-[11px] leading-tight ${done ? "text-neutral-900" : "text-neutral-400"}`}>
              {step.label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function StayBadge({ status }: { status: Stay["status"] }) {
  const look =
    status === "declined" || status === "cancelled"
      ? "bg-neutral-100 text-neutral-600"
      : status === "requested"
        ? "bg-amber-50 text-amber-800"
        : status === "checked_out"
          ? "bg-neutral-100 text-neutral-700"
          : status === "checked_in" || status === "paid"
            ? "bg-mint text-emerald-800"
            : "bg-aqua/35 text-ocean-ink";
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${look}`}>
      {vacationStatusText[status]}
    </span>
  );
}

/* ---------- The student's page ---------- */

export default function VacationStay() {
  const { data } = useDashboard();

  if (!data) {
    return (
      <div className={`${panel} space-y-4 p-6`} aria-hidden="true">
        <Skeleton className="h-5 w-48 rounded-full" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-11 w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-xl" />
      </div>
    );
  }

  const period = data.vacation;
  if (!period) {
    return (
      <EmptyState
        icon={Palmtree}
        title="Vacation stays aren't open yet"
        text="When the hall opens requests for the next break, you can ask to stay on here."
      />
    );
  }

  if (data.booking?.status !== "confirmed" || !data.room) {
    return (
      <EmptyState
        icon={Palmtree}
        title="Vacation stays are for residents"
        text="Once you've moved into a room this semester, you can ask to keep it over the break."
        action={
          <Link href="/dashboard/room" className={btn.primary}>
            See my room
          </Link>
        }
      />
    );
  }

  const active = data.vacationStays.find(isActiveStay) ?? null;
  const past = data.vacationStays.filter((v) => v !== active);

  return (
    <div className="space-y-6">
      {active ? <StayCard stay={active} period={period} /> : <RequestForm period={period} roomLabel={`Room ${data.room.roomId}, ${data.room.bedLabel}`} />}
      {past.length > 0 && (
        <section className={panel} aria-labelledby="past-title">
          <div className="p-6 pb-2">
            <PanelHeader id="past-title" title="Earlier requests" />
          </div>
          <ul className="divide-y divide-neutral-100 pb-2">
            {past.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-3 px-6 py-3.5">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">
                    {formatDate(v.startDate)} to {formatDate(v.endDate)}
                  </span>
                  <span className="block text-xs text-neutral-500">{v.officeNote ?? `${v.fee.nights} nights, ${formatCedis(v.fee.total)}`}</span>
                </span>
                <StayBadge status={v.status} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function RequestForm({ period, roomLabel }: { period: VacationPeriod; roomLabel: string }) {
  const { requestVacationStay } = useDashboard();
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState<string>("");
  const [details, setDetails] = useState("");
  const [errors, setErrors] = useState<{ dates?: string; reason?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const datesProblem = startDate && endDate ? vacationDatesProblem(startDate, endDate, period) : null;
  const fee = startDate && endDate && !datesProblem ? vacationFee(startDate, endDate, period) : null;

  async function submit() {
    const result = vacationRequestSchema.safeParse({
      startDate,
      endDate,
      reason: reason || undefined,
      details: details.trim() ? details : undefined,
    });
    const problem = vacationDatesProblem(startDate, endDate, period);
    if (!result.success || problem) {
      const e = result.success ? {} : fieldErrors(result.error);
      setErrors({ dates: problem ?? e.startDate ?? e.endDate, reason: e.reason });
      document.getElementById(problem ? "stay-start" : "reason-group")?.focus();
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await requestVacationStay(result.data);
    } catch (err) {
      setErrors({ form: errorMessage(err) });
      setBusy(false);
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <section className={`${panel} p-6`} aria-labelledby="request-title">
        <PanelHeader
          id="request-title"
          title="Ask to stay over the break"
          subtitle={`You keep ${roomLabel}. The hall office reviews your request, then you pay to confirm.`}
        />

        <div className="mt-6 space-y-6">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Your dates</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs text-neutral-500">First night</span>
                <input
                  id="stay-start"
                  type="date"
                  min={period.opens}
                  max={period.closes}
                  value={startDate}
                  onChange={(e) => {
                    setStartDate(e.target.value);
                    setErrors((x) => ({ ...x, dates: undefined }));
                  }}
                  aria-invalid={Boolean(errors.dates)}
                  aria-describedby="dates-hint"
                  className={input}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs text-neutral-500">Day you leave</span>
                <input
                  id="stay-end"
                  type="date"
                  min={startDate || period.opens}
                  max={period.closes}
                  value={endDate}
                  onChange={(e) => {
                    setEndDate(e.target.value);
                    setErrors((x) => ({ ...x, dates: undefined }));
                  }}
                  aria-invalid={Boolean(errors.dates)}
                  aria-describedby="dates-hint"
                  className={input}
                />
              </label>
            </div>
            <p id="dates-hint" className={`mt-2 text-xs ${errors.dates || datesProblem ? "text-danger" : "text-neutral-500"}`}>
              {errors.dates ?? datesProblem ?? `${period.name}: ${formatDate(period.opens)} to ${formatDate(period.closes)}.`}
            </p>
          </fieldset>

          <fieldset id="reason-group" tabIndex={-1} className="outline-none">
            <legend className="mb-2 text-sm font-medium">Why are you staying?</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {VACATION_REASONS.map((r) => (
                <label key={r} className={`${option(reason === r)} p-3 text-sm font-medium`}>
                  <input
                    type="radio"
                    name="vacation-reason"
                    className="sr-only"
                    checked={reason === r}
                    onChange={() => {
                      setReason(r);
                      setErrors((x) => ({ ...x, reason: undefined }));
                    }}
                  />
                  {r}
                </label>
              ))}
            </div>
            {errors.reason && <p className="mt-1.5 text-xs text-danger">{errors.reason}</p>}
            <label htmlFor="stay-details" className="mt-4 block text-sm font-medium">
              Anything the office should know? <span className="font-normal text-neutral-400">(optional)</span>
            </label>
            <textarea
              id="stay-details"
              rows={3}
              maxLength={300}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g. My internship at a bank in Accra runs June to August."
              className={`${input} mt-2 h-auto resize-none py-2.5`}
            />
          </fieldset>

          {errors.form && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
              {errors.form}
            </p>
          )}
        </div>
      </section>

      <aside className={`${panel} p-6 lg:sticky lg:top-24`} aria-labelledby="cost-title">
        <PanelHeader id="cost-title" title="What it costs" subtitle="You only pay once the office accepts." />
        <div className="mt-5">
          {fee ? (
            <FeeLines fee={fee} period={period} />
          ) : (
            <p className="flex items-center gap-2 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-500">
              <CalendarRange size={16} aria-hidden="true" />
              Choose your dates to see the price.
            </p>
          )}
          <p className="mt-4 text-xs leading-relaxed text-neutral-500">
            {formatCedis(period.dailyRate)} a night, or {formatCedis(period.weeklyRate)} for each full week. Extra nights
            never cost more than another week.
          </p>
        </div>
        <button type="button" onClick={submit} disabled={busy} className={`${btn.primaryLg} mt-6`}>
          {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
          Send request
        </button>
      </aside>
    </div>
  );
}

function StayCard({ stay, period }: { stay: Stay; period: VacationPeriod }) {
  const { cancelVacationStay, openVacationPay } = useDashboard();
  const [cancelling, setCancelling] = useState(false);
  const canCancel = stay.status === "requested" || stay.status === "accepted";

  const nextStep: Record<string, string> = {
    requested: "The hall office will accept or decline your request. You'll see their answer here.",
    accepted: "Accepted. Pay to confirm your stay; your bed isn't held for the break until you do.",
    paid: `You're all set. Check in at the hall office on ${formatDate(stay.startDate)}.`,
    checked_in: `Enjoy your stay. Check out at the hall office by ${formatDate(stay.endDate)}.`,
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_340px]">
      <section className={`${panel} p-6`} aria-labelledby="stay-title">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="stay-title" className="text-lg font-semibold tracking-[-0.02em]">
              {formatDate(stay.startDate)} to {formatDate(stay.endDate)}
            </h2>
            <p className="mt-0.5 text-sm text-neutral-500">
              Room {stay.roomId}, {stay.bedLabel}, {stay.fee.nights} nights
            </p>
          </div>
          <StayBadge status={stay.status} />
        </div>

        <div className="mt-6">
          <StaySteps stay={stay} />
        </div>

        <p className="mt-6 flex items-start gap-2.5 rounded-2xl bg-sky/60 px-4 py-3 text-sm text-ocean-ink">
          <Check size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {nextStep[stay.status]}
        </p>

        {stay.requestedDates && (
          <p className="mt-3 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
            The office changed your dates. You asked for {formatDate(stay.requestedDates.startDate)} to{" "}
            {formatDate(stay.requestedDates.endDate)}.
          </p>
        )}
        {stay.officeNote && (
          <p className="mt-3 rounded-2xl bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
            <span className="font-medium text-neutral-950">From the hall office: </span>
            {stay.officeNote}
          </p>
        )}

        <h3 className="mt-8 text-sm font-medium">History</h3>
        <ol className="mt-4 space-y-4 border-l border-neutral-200 pl-5">
          {stay.updates.map((u, i) => (
            <li key={`${u.at}-${i}`} className="relative">
              <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-ocean ring-4 ring-white" aria-hidden="true" />
              <p className="text-sm">{u.text}</p>
              <p className="mt-0.5 text-xs text-neutral-500">{formatDateTime(u.at)}</p>
            </li>
          ))}
        </ol>
      </section>

      <aside className={`${panel} p-6 lg:sticky lg:top-24`} aria-labelledby="stay-cost-title">
        <PanelHeader id="stay-cost-title" title="Cost" subtitle={stay.reason} />
        <div className="mt-5">
          <FeeLines fee={stay.fee} period={period} />
        </div>
        {stay.status === "accepted" && (
          <button type="button" onClick={() => openVacationPay(stay.id)} className={`${btn.primaryLg} mt-6`}>
            <Wallet aria-hidden="true" />
            Pay {formatCedis(stay.fee.total)}
          </button>
        )}
        {canCancel && (
          <button type="button" onClick={() => setCancelling(true)} className={`${btn.secondaryLg} mt-2`}>
            {stay.status === "requested" ? "Withdraw request" : "Cancel stay"}
          </button>
        )}
      </aside>

      <ConfirmDialog
        open={cancelling}
        onClose={() => setCancelling(false)}
        title={stay.status === "requested" ? "Withdraw this request?" : "Cancel this stay?"}
        description="You can send a new request afterwards, if the vacation is still open."
        confirmLabel={stay.status === "requested" ? "Withdraw request" : "Cancel stay"}
        danger
        onConfirm={() => cancelVacationStay(stay.id)}
      />
    </div>
  );
}
