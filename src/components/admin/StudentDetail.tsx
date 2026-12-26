"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, BellRing, Check, FileImage, Loader2, MessageSquareText, SearchX } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { MorphingPopover, MorphingPopoverContent, MorphingPopoverTrigger } from "@/components/ui/morphing-popover";
import { PanelHeader } from "@/components/dashboard/PageHeader";
import { btn, input, panel } from "@/components/dashboard/ui";
import { errorMessage } from "@/lib/api";
import type { AdminStudent } from "@/lib/domain/admin";
import type { DocumentStatus } from "@/lib/domain/types";
import { formatCedis, formatDate, formatDateTime, initials } from "@/lib/format";
import { fieldErrors } from "@/lib/validation/common";
import { requestChangesSchema } from "@/lib/validation/schemas";
import { useAdmin } from "./AdminStore";
import { DetailSkeleton } from "./Skeletons";
import { ActionButton, StudentStatusBadge } from "./ui";

const documentText: Record<DocumentStatus, string> = {
  missing: "Not uploaded yet",
  in_review: "Uploaded, waiting for you to check it",
  verified: "Checked and accepted",
  rejected: "Sent back to the student",
};

export default function StudentDetail() {
  const params = useParams<{ id: string }>();
  const { data } = useAdmin();
  if (!data) return <DetailSkeleton />;

  const id = decodeURIComponent(params.id ?? "");
  const student = data.students.find((s) => s.id === id);
  if (!student) {
    return (
      <EmptyState
        icon={SearchX}
        title="We couldn't find that student"
        text="The link may be wrong, or the account was removed."
        action={
          <Link href="/admin/students" className={btn.primary}>
            See all students
          </Link>
        }
      />
    );
  }
  return <Detail student={student} />;
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[180px_1fr] sm:gap-4">
      <dt className="text-sm text-neutral-500">{label}</dt>
      <dd className="text-sm text-neutral-950">{children}</dd>
    </div>
  );
}

function Detail({ student: s }: { student: AdminStudent }) {
  return (
    <div className="space-y-6">
      <Link href="/admin/students" className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-950">
        <ArrowLeft size={16} aria-hidden="true" />
        All students
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className={`${panel} p-6`} aria-labelledby="student-title">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-aqua/40 text-sm font-semibold text-ocean-ink">
                {initials(s.fullName)}
              </span>
              <div className="min-w-0 flex-1">
                <h2 id="student-title" className="text-lg font-semibold tracking-[-0.02em]">
                  {s.fullName}
                </h2>
                <p className="text-sm text-neutral-500 tabular-nums">Student ID {s.studentId}</p>
              </div>
              <StudentStatusBadge status={s.status} />
            </div>

            <dl className="mt-4 divide-y divide-neutral-100 border-t border-neutral-100">
              <Row label="Programme">
                {s.programme}, {s.level}
              </Row>
              <Row label="School">{s.school}</Row>
              <Row label="Email">
                <a href={`mailto:${s.email}`} className="text-ocean hover:underline">
                  {s.email}
                </a>
              </Row>
              <Row label="Phone">
                <a href={`tel:${s.phone}`} className="text-ocean hover:underline tabular-nums">
                  {s.phone}
                </a>
              </Row>
              <Row label="Emergency contact">
                {s.emergencyContact ? (
                  <>
                    {s.emergencyContact.name} ({s.emergencyContact.relationship}),{" "}
                    <span className="tabular-nums">{s.emergencyContact.phone}</span>
                  </>
                ) : (
                  <span className="text-neutral-500">Not added</span>
                )}
              </Row>
              <Row label="Signed up">{formatDateTime(s.appliedAt)}</Row>
            </dl>
          </section>

          <section className={`${panel} p-6`} aria-labelledby="doc-title">
            <PanelHeader id="doc-title" title="Student ID card" subtitle={documentText[s.studentIdDocument]} />
            <div className="mt-5 flex aspect-[86/54] max-w-sm flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 text-center text-sm text-neutral-500">
              <FileImage size={22} aria-hidden="true" />
              {s.studentIdDocument === "missing" ? "No file yet" : "The uploaded card shows here once files are stored"}
            </div>
            {s.statusNote && (
              <p className="mt-4 rounded-2xl bg-neutral-100 px-4 py-3 text-sm text-neutral-700">
                <span className="font-medium text-neutral-950">Your note to the student: </span>
                {s.statusNote}
              </p>
            )}
          </section>

          <Accommodation student={s} />
        </div>

        <Decision student={s} />
      </div>
    </div>
  );
}

function Accommodation({ student: s }: { student: AdminStudent }) {
  const { sendPaymentReminder } = useAdmin();
  return (
    <section className={`${panel} p-6`} aria-labelledby="acc-title">
      <PanelHeader id="acc-title" title="Room and fees" />
      {!s.booking ? (
        <p className="mt-3 text-sm text-neutral-500">
          {s.status === "approved" ? "Approved, but hasn't booked a bed yet." : "Can book once approved."}
        </p>
      ) : (
        <dl className="mt-4 divide-y divide-neutral-100 border-t border-neutral-100">
          <Row label="Bed">
            <Link href="/admin/rooms" className="text-ocean hover:underline">
              Room {s.booking.roomId}, {s.booking.bedLabel}
            </Link>
          </Row>
          <Row label="Booking">
            {s.booking.status === "confirmed"
              ? `Confirmed (${s.booking.id})`
              : `Deposit of ${formatCedis(s.booking.deposit)} due by ${formatDate(s.booking.holdUntil)}`}
          </Row>
          {s.total !== null && (
            <Row label="This semester">
              <span className="tabular-nums">
                {formatCedis(s.paid)} paid of {formatCedis(s.total)}
              </span>
              {s.balance > 0 && <span className="block text-neutral-500 tabular-nums">{formatCedis(s.balance)} left to pay</span>}
            </Row>
          )}
        </dl>
      )}
      {s.balance > 0 && s.booking?.status === "confirmed" && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <ActionButton onRun={() => sendPaymentReminder(s.id)} className={btn.secondary}>
            <BellRing aria-hidden="true" />
            Send a payment reminder
          </ActionButton>
          {s.remindedAt && (
            <span className="text-xs text-neutral-500">Last reminded {formatDateTime(s.remindedAt)}</span>
          )}
        </div>
      )}
    </section>
  );
}

function Decision({ student: s }: { student: AdminStudent }) {
  const { approveStudent, requestStudentChanges } = useAdmin();
  const [note, setNote] = useState("");
  const [noteError, setNoteError] = useState("");
  const [busy, setBusy] = useState<"approve" | "changes" | null>(null);
  const [formError, setFormError] = useState("");
  const [asking, setAsking] = useState(false);
  const [noteSendError, setNoteSendError] = useState("");

  if (s.status === "approved") {
    return (
      <section className={`${panel} p-6`} aria-labelledby="decision-title">
        <PanelHeader id="decision-title" title="Approved" subtitle="This student can book a room and pay fees." />
        <p className="mt-4 flex items-center gap-2 rounded-2xl bg-mint/60 px-4 py-3 text-sm text-emerald-900">
          <Check size={16} aria-hidden="true" />
          Student ID checked and accepted.
        </p>
      </section>
    );
  }

  const canApprove = s.studentIdDocument === "in_review" || s.studentIdDocument === "verified";

  async function approve() {
    setBusy("approve");
    setFormError("");
    try {
      await approveStudent(s.id);
    } catch (err) {
      setFormError(errorMessage(err));
    }
    setBusy(null);
  }

  async function askForChanges() {
    const result = requestChangesSchema.safeParse({ studentId: s.id, note });
    if (!result.success) {
      setNoteError(fieldErrors(result.error).note ?? "Check the note.");
      document.getElementById("changes-note")?.focus();
      return;
    }
    setBusy("changes");
    setNoteSendError("");
    try {
      await requestStudentChanges(result.data);
      setNote("");
      setAsking(false);
    } catch (err) {
      setNoteSendError(errorMessage(err));
    }
    setBusy(null);
  }

  /** Open or close the note box. Closing keeps what was typed, unless it was sent. */
  function setNoteOpen(open: boolean) {
    if (busy === "changes") return;
    setAsking(open);
    setNoteError("");
    setNoteSendError("");
  }

  return (
    <section className={`${panel} p-6 lg:sticky lg:top-24`} aria-labelledby="decision-title">
      <PanelHeader
        id="decision-title"
        title="Your decision"
        subtitle={
          s.status === "action_required"
            ? "You asked for changes. Approve once the student has fixed it."
            : "Check the student ID matches the name and programme."
        }
      />

      {formError && (
        <p role="alert" className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
          {formError}
        </p>
      )}

      <button
        type="button"
        onClick={approve}
        disabled={busy !== null || !canApprove}
        className={`${btn.primaryLg} mt-5`}
      >
        {busy === "approve" ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Check aria-hidden="true" />}
        Approve {s.fullName.split(" ")[0]}
      </button>
      {!canApprove && (
        <p className="mt-2 text-xs text-neutral-500">Waiting for the student to upload a new student ID.</p>
      )}

      <div className="mt-6 border-t border-neutral-100 pt-5">
        <MorphingPopover
          open={asking}
          onOpenChange={setNoteOpen}
          transition={{ type: "spring", bounce: 0.05, duration: 0.3 }}
          className="block"
        >
          <MorphingPopoverTrigger className={`${btn.secondaryLg} gap-2`} disabled={busy !== null}>
            <MessageSquareText aria-hidden="true" />
            Ask for changes
          </MorphingPopoverTrigger>
          <MorphingPopoverContent
            aria-labelledby="changes-title"
            className="bottom-0 left-0 right-0 z-10 p-0 lg:bottom-auto lg:top-0"
          >
            <div className="p-4">
              <label id="changes-title" htmlFor="changes-note" className="block text-sm font-medium">
                Ask for changes
              </label>
              <p id="changes-hint" className="mt-0.5 text-xs text-neutral-500">
                {s.fullName.split(" ")[0]} sees this note on their dashboard.
              </p>
              <textarea
                id="changes-note"
                rows={4}
                maxLength={500}
                autoFocus
                value={note}
                onChange={(e) => {
                  setNote(e.target.value);
                  setNoteError("");
                }}
                placeholder="e.g. The photo is too blurry to read. Please upload a clearer photo of the front of your card."
                aria-invalid={Boolean(noteError)}
                aria-describedby={noteError ? "changes-error" : "changes-hint"}
                className={`${input} mt-3 h-auto resize-none py-2.5 ${noteError ? "border-danger focus:border-danger focus:ring-danger/15" : ""}`}
              />
              {noteError && (
                <p id="changes-error" className="mt-1.5 text-xs text-danger">
                  {noteError}
                </p>
              )}
              {noteSendError && (
                <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-danger">
                  {noteSendError}
                </p>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 border-t border-neutral-100 px-3 py-2.5">
              <button
                type="button"
                onClick={() => setNoteOpen(false)}
                aria-label="Close without sending"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
              >
                <ArrowLeft size={16} />
              </button>
              <button type="button" onClick={askForChanges} disabled={busy !== null} className={btn.primary}>
                {busy === "changes" && <Loader2 className="animate-spin" aria-hidden="true" />}
                Send note
              </button>
            </div>
          </MorphingPopoverContent>
        </MorphingPopover>
      </div>
    </section>
  );
}
