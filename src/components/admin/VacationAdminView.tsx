"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Loader2, LogIn, LogOut, Palmtree } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { btn, input, panel, tab, tabStrip } from "@/components/dashboard/ui";
import { FeeLines, StayBadge, StaySteps } from "@/components/dashboard/vacation/VacationStay";
import Modal from "@/components/ui/Modal";
import { errorMessage } from "@/lib/api";
import type { AdminVacationStay } from "@/lib/domain/admin";
import type { VacationPeriod } from "@/lib/domain/types";
import { formatCedis, formatDate, formatShortDate } from "@/lib/format";
import { fieldErrors } from "@/lib/validation/common";
import { vacationAcceptSchema, vacationReasonSchema } from "@/lib/validation/schemas";
import { vacationDatesProblem, vacationFee } from "@/lib/vacation";
import { useAdmin } from "./AdminStore";
import { TableSkeleton } from "./Skeletons";
import { ActionButton, table } from "./ui";

type Filter = "review" | "unpaid" | "paid" | "staying" | "past";

const filters: { id: Filter; label: string; match: (v: AdminVacationStay) => boolean }[] = [
  { id: "review", label: "To review", match: (v) => v.status === "requested" },
  { id: "unpaid", label: "Waiting for payment", match: (v) => v.status === "accepted" },
  { id: "paid", label: "Paid", match: (v) => v.status === "paid" },
  { id: "staying", label: "Staying now", match: (v) => v.status === "checked_in" },
  { id: "past", label: "Past", match: (v) => ["checked_out", "declined", "cancelled"].includes(v.status) },
];

const emptyText: Record<Filter, string> = {
  review: "No requests waiting. Residents ask from their dashboard.",
  unpaid: "Nobody is waiting to pay.",
  paid: "No paid stays waiting to check in.",
  staying: "Nobody is staying over the break right now.",
  past: "Finished, declined and cancelled stays show here.",
};

export default function VacationAdminView() {
  const { data, checkInVacationStay, checkOutVacationStay } = useAdmin();
  const [filter, setFilter] = useState<Filter>("review");
  const [reviewing, setReviewing] = useState<AdminVacationStay | null>(null);
  const [cancelling, setCancelling] = useState<AdminVacationStay | null>(null);

  const rows = useMemo(() => {
    if (!data) return [];
    const match = filters.find((f) => f.id === filter)!.match;
    return data.vacationStays.filter(match).sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [data, filter]);

  if (!data) return <TableSkeleton />;
  const period = data.vacation;

  return (
    <section className={panel} aria-label="Vacation stays">
      <div className="flex flex-wrap items-center gap-3 border-b border-neutral-100 p-4 sm:px-6">
        <div role="tablist" aria-label="Show" className={`${tabStrip} w-fit`}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={tab(filter === f.id)}
            >
              {f.label}
              <span className={`text-xs tabular-nums ${filter === f.id ? "text-white/80" : "text-neutral-400"}`}>
                {data.vacationStays.filter(f.match).length}
              </span>
            </button>
          ))}
        </div>
        {period && (
          <p className="text-xs text-neutral-500 md:ml-auto">
            {period.name}, {formatShortDate(period.opens)} to {formatShortDate(period.closes)}.{" "}
            {formatCedis(period.dailyRate)} a night, {formatCedis(period.weeklyRate)} a week.
          </p>
        )}
      </div>

      {rows.length === 0 ? (
        <EmptyState plain icon={Palmtree} title="Nothing here" text={emptyText[filter]} />
      ) : (
        <div className={table.wrap}>
          <table className={table.table}>
            <thead>
              <tr>
                <th scope="col" className={table.th}>Student</th>
                <th scope="col" className={table.th}>Dates</th>
                <th scope="col" className={table.th}>Reason</th>
                <th scope="col" className={`${table.th} text-right`}>Fee</th>
                <th scope="col" className={table.th}>Status</th>
                <th scope="col" className={table.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((v) => (
                <tr key={v.id} className={table.row}>
                  <td className={table.td}>
                    <Link href={`/admin/students/${encodeURIComponent(v.student.id)}`} className="font-medium hover:text-ocean">
                      {v.student.name}
                    </Link>
                    <span className="block text-xs text-neutral-500">
                      Room {v.roomId}, {v.bedLabel}
                    </span>
                  </td>
                  <td data-label="Dates" className={`${table.td} text-neutral-600`}>
                    {formatShortDate(v.startDate)} to {formatShortDate(v.endDate)}
                    <span className="block text-xs text-neutral-500">{v.fee.nights} nights</span>
                  </td>
                  <td data-label="Reason" className={`${table.td} max-w-[220px] text-neutral-600`}>
                    <span className="line-clamp-2">{v.reason}</span>
                  </td>
                  <td data-label="Fee" className={`${table.td} text-right font-medium tabular-nums`}>{formatCedis(v.fee.total)}</td>
                  <td data-label="Status" className={table.td}>
                    <StayBadge status={v.status} />
                  </td>
                  <td className={`${table.td} ${table.action} text-right`}>
                    <span className="inline-flex gap-1.5">
                      {v.status === "requested" && (
                        <button type="button" onClick={() => setReviewing(v)} className={`${btn.primary} h-9 px-3.5`}>
                          Review
                        </button>
                      )}
                      {v.status === "paid" && (
                        <ActionButton
                          onRun={() => checkInVacationStay(v.id)}
                          className={`${btn.primary} h-9 px-3.5`}
                          label={`Check in ${v.student.name}`}
                        >
                          <LogIn aria-hidden="true" />
                          Check in
                        </ActionButton>
                      )}
                      {v.status === "checked_in" && (
                        <ActionButton
                          onRun={() => checkOutVacationStay(v.id)}
                          className={`${btn.secondary} h-9 px-3.5`}
                          label={`Check out ${v.student.name}`}
                        >
                          <LogOut aria-hidden="true" />
                          Check out
                        </ActionButton>
                      )}
                      {(v.status === "accepted" || v.status === "paid") && (
                        <button
                          type="button"
                          onClick={() => setCancelling(v)}
                          className={`${btn.ghost} text-danger hover:bg-red-50 hover:text-danger`}
                        >
                          Cancel
                        </button>
                      )}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {period && <ReviewDialog stay={reviewing} period={period} onClose={() => setReviewing(null)} />}
      <CancelDialog stay={cancelling} onClose={() => setCancelling(null)} />
    </section>
  );
}

/* ---------- Review: change dates, accept, or decline with a reason ---------- */

function ReviewDialog({ stay, period, onClose }: { stay: AdminVacationStay | null; period: VacationPeriod; onClose: () => void }) {
  return (
    <Modal
      open={stay !== null}
      onClose={onClose}
      title={stay ? `${stay.student.name}'s vacation stay` : ""}
      description={stay ? `Room ${stay.roomId}, ${stay.bedLabel}. ${stay.reason}` : undefined}
    >
      {/* Keyed so each request opens with its own dates, not the last one's. */}
      {stay && <ReviewForm key={stay.id} stay={stay} period={period} onDone={onClose} />}
    </Modal>
  );
}

function ReviewForm({ stay, period, onDone }: { stay: AdminVacationStay; period: VacationPeriod; onDone: () => void }) {
  const { acceptVacationStay, declineVacationStay } = useAdmin();
  const [startDate, setStartDate] = useState(stay.startDate);
  const [endDate, setEndDate] = useState(stay.endDate);
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");
  const [errors, setErrors] = useState<{ dates?: string; reason?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  const changed = startDate !== stay.startDate || endDate !== stay.endDate;
  const datesProblem = vacationDatesProblem(startDate, endDate, period);
  const fee = datesProblem ? null : vacationFee(startDate, endDate, period);

  async function accept() {
    const result = vacationAcceptSchema.safeParse({
      stayId: stay.id,
      ...(changed ? { startDate, endDate } : {}),
    });
    if (!result.success || datesProblem) {
      setErrors({ dates: datesProblem ?? (result.success ? undefined : fieldErrors(result.error).endDate) });
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await acceptVacationStay(result.data);
      onDone();
    } catch (err) {
      setErrors({ form: errorMessage(err) });
      setBusy(false);
    }
  }

  async function decline() {
    const result = vacationReasonSchema.safeParse({ stayId: stay.id, reason });
    if (!result.success) {
      setErrors({ reason: fieldErrors(result.error).reason });
      document.getElementById("decline-reason")?.focus();
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await declineVacationStay(result.data);
      onDone();
    } catch (err) {
      setErrors({ form: errorMessage(err) });
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <StaySteps stay={stay} />

      {!declining ? (
        <>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Dates</legend>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="mb-1.5 block text-xs text-neutral-500">First night</span>
                <input
                  type="date"
                  min={period.opens}
                  max={period.closes}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className={input}
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-xs text-neutral-500">Day they leave</span>
                <input
                  type="date"
                  min={startDate || period.opens}
                  max={period.closes}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className={input}
                />
              </label>
            </div>
            <p className={`mt-2 text-xs ${errors.dates || datesProblem ? "text-danger" : "text-neutral-500"}`}>
              {errors.dates ??
                datesProblem ??
                (changed
                  ? `Changed from ${formatDate(stay.startDate)} to ${formatDate(stay.endDate)}. The student sees the new dates and price.`
                  : "Change the dates if the hall can only take part of the request.")}
            </p>
          </fieldset>

          {fee && (
            <div className="rounded-2xl bg-neutral-50 p-4">
              <FeeLines fee={fee} period={period} />
            </div>
          )}

          {errors.form && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
              {errors.form}
            </p>
          )}

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <button type="button" onClick={() => setDeclining(true)} className={`${btn.ghost} text-danger hover:bg-red-50 hover:text-danger`}>
              Decline
            </button>
            <button type="button" onClick={accept} disabled={busy || Boolean(datesProblem)} className={btn.primary}>
              {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
              {changed ? "Accept with new dates" : "Accept"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div>
            <label htmlFor="decline-reason" className="block text-sm font-medium">
              Why are you declining?
            </label>
            <p className="mt-0.5 text-xs text-neutral-500">{stay.student.name.split(" ")[0]} sees this on their dashboard.</p>
            <textarea
              id="decline-reason"
              rows={3}
              maxLength={300}
              autoFocus
              value={reason}
              onChange={(e) => {
                setReason(e.target.value);
                setErrors({});
              }}
              placeholder="e.g. Block D closes for repairs in June. You're welcome to ask for July instead."
              aria-invalid={Boolean(errors.reason)}
              className={`${input} mt-2 h-auto resize-none py-2.5 ${errors.reason ? "border-danger" : ""}`}
            />
            {errors.reason && <p className="mt-1.5 text-xs text-danger">{errors.reason}</p>}
          </div>
          {errors.form && (
            <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
              {errors.form}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
            <button type="button" onClick={() => setDeclining(false)} className={btn.secondary}>
              Back
            </button>
            <button
              type="button"
              onClick={decline}
              disabled={busy}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-[26px] bg-danger px-4 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60 [&_svg]:size-4"
            >
              {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
              Decline request
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- Cancel an accepted or paid stay ---------- */

function CancelDialog({ stay, onClose }: { stay: AdminVacationStay | null; onClose: () => void }) {
  return (
    <Modal
      open={stay !== null}
      onClose={onClose}
      title="Cancel this vacation stay?"
      description={
        stay
          ? `${stay.student.name}, ${formatDate(stay.startDate)} to ${formatDate(stay.endDate)}.${
              stay.status === "paid" ? ` They've paid ${formatCedis(stay.fee.total)}: arrange the refund with them.` : ""
            }`
          : undefined
      }
    >
      {stay && <CancelForm key={stay.id} stay={stay} onDone={onClose} />}
    </Modal>
  );
}

function CancelForm({ stay, onDone }: { stay: AdminVacationStay; onDone: () => void }) {
  const { cancelVacationStay } = useAdmin();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    const result = vacationReasonSchema.safeParse({ stayId: stay.id, reason });
    if (!result.success) {
      setError(fieldErrors(result.error).reason ?? "Give a reason.");
      return;
    }
    setBusy(true);
    try {
      await cancelVacationStay(result.data);
      onDone();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="cancel-reason" className="block text-sm font-medium">
          Reason for the student
        </label>
        <textarea
          id="cancel-reason"
          rows={3}
          maxLength={300}
          autoFocus
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            setError("");
          }}
          placeholder="e.g. Your block needs urgent repairs that week."
          aria-invalid={Boolean(error)}
          className={`${input} mt-2 h-auto resize-none py-2.5 ${error ? "border-danger" : ""}`}
        />
        {error && <p className="mt-1.5 text-xs text-danger">{error}</p>}
      </div>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onDone} className={btn.secondary}>
          Keep it
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-[26px] bg-danger px-4 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:opacity-60 [&_svg]:size-4"
        >
          {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
          Cancel stay
        </button>
      </div>
    </div>
  );
}
