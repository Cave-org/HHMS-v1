"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Camera, Loader2, SearchX } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import { PanelHeader } from "@/components/dashboard/PageHeader";
import { RequestProgress, RequestStatusBadge } from "@/components/dashboard/RequestStatus";
import { btn, input, option, panel } from "@/components/dashboard/ui";
import { errorMessage } from "@/lib/api";
import type { AdminRequest, StaffMember } from "@/lib/domain/admin";
import type { RequestCategory, RequestUpdate } from "@/lib/domain/types";
import { formatDateTime } from "@/lib/format";
import { fieldErrors } from "@/lib/validation/common";
import { requestUpdateSchema } from "@/lib/validation/schemas";
import { useAdmin } from "./AdminStore";
import { DetailSkeleton } from "./Skeletons";

const who: Record<RequestUpdate["by"], string> = { student: "Student", office: "Hall office", staff: "Maintenance" };

/** The trade that usually handles each kind of problem, to suggest who to send. */
const tradeFor: Record<RequestCategory, string | null> = {
  Plumbing: "Plumbing",
  Electrical: "Electrical",
  Furniture: "Carpentry",
  Cleaning: "Cleaning",
  Internet: "Internet",
  Other: null,
};

export default function RequestAdminDetail() {
  const params = useParams<{ id: string }>();
  const { data } = useAdmin();
  if (!data) return <DetailSkeleton />;

  const id = decodeURIComponent(params.id ?? "");
  const request = data.requests.find((r) => r.id === id);
  if (!request) {
    return (
      <EmptyState
        icon={SearchX}
        title="We couldn't find that request"
        text="The link may be wrong, or the request was removed."
        action={
          <Link href="/admin/requests" className={btn.primary}>
            See all requests
          </Link>
        }
      />
    );
  }
  return <Detail request={request} staff={data.staff} />;
}

function Detail({ request: r, staff }: { request: AdminRequest; staff: StaffMember[] }) {
  const closed = r.status === "resolved" || r.status === "cancelled";
  return (
    <div className="space-y-6">
      <Link href="/admin/requests" className="inline-flex items-center gap-1.5 text-sm font-medium text-neutral-500 hover:text-neutral-950">
        <ArrowLeft size={16} aria-hidden="true" />
        All requests
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <section className={`${panel} p-6`} aria-labelledby="req-title">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 id="req-title" className="text-lg font-semibold tracking-[-0.02em]">
                  {r.title}
                </h2>
                <p className="mt-1 text-sm text-neutral-500">
                  {r.category}, {r.id}, reported {formatDateTime(r.createdAt)}
                </p>
              </div>
              <span className="flex items-center gap-2">
                {r.urgent && !closed && (
                  <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-danger">Urgent</span>
                )}
                <RequestStatusBadge status={r.status} />
              </span>
            </div>
            <div className="mt-5">
              <RequestProgress request={r} labelled />
            </div>
            <dl className="mt-6 grid gap-4 border-t border-neutral-100 pt-5 sm:grid-cols-3">
              <div>
                <dt className="text-xs text-neutral-500">Room</dt>
                <dd className="mt-1 text-sm font-medium">{r.roomId ?? "None"}</dd>
              </div>
              <div>
                <dt className="text-xs text-neutral-500">Reported by</dt>
                <dd className="mt-1 text-sm font-medium">
                  <Link href={`/admin/students/${encodeURIComponent(r.student.id)}`} className="text-ocean hover:underline">
                    {r.student.name}
                  </Link>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-neutral-500">Assigned to</dt>
                <dd className="mt-1 text-sm font-medium">{r.assignee ?? "Nobody yet"}</dd>
              </div>
            </dl>
            {r.details && <p className="mt-5 rounded-2xl bg-neutral-50 px-4 py-3 text-sm leading-relaxed text-neutral-700">{r.details}</p>}
            {r.hasPhoto && (
              <p className="mt-3 inline-flex items-center gap-2 text-xs text-neutral-500">
                <Camera size={14} aria-hidden="true" />
                The student added a photo
              </p>
            )}
          </section>

          <section className={`${panel} p-6`} aria-labelledby="history-title">
            <PanelHeader id="history-title" title="History" />
            <ol className="mt-5 space-y-5 border-l border-neutral-200 pl-5">
              {r.updates.map((u, i) => (
                <li key={`${u.at}-${i}`} className="relative">
                  <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-ocean ring-4 ring-white" aria-hidden="true" />
                  <p className="text-sm">{u.text}</p>
                  <p className="mt-0.5 text-xs text-neutral-500">
                    {who[u.by]}, {formatDateTime(u.at)}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-6 lg:sticky lg:top-24">
          {closed ? (
            <section className={`${panel} p-6`}>
              <PanelHeader
                title={r.status === "resolved" ? "Fixed" : "Cancelled"}
                subtitle={
                  r.status === "cancelled"
                    ? "The student cancelled this request."
                    : r.studentConfirmed
                      ? "The student confirmed it's working."
                      : "Waiting for the student to confirm it's working. If it isn't, they can reopen it."
                }
              />
            </section>
          ) : (
            <>
              <Assign request={r} staff={staff} />
              {r.assignee && <Update request={r} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Assign({ request: r, staff }: { request: AdminRequest; staff: StaffMember[] }) {
  const { assignRequest } = useAdmin();
  const suggestedTrade = tradeFor[r.category];
  const current = staff.find((m) => m.name === r.assignee);
  const suggested = staff.find((m) => m.trade === suggestedTrade);
  const [staffId, setStaffId] = useState(current?.id ?? suggested?.id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function assign() {
    if (!staffId) {
      setError("Choose who to send.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await assignRequest({ requestId: r.id, staffId });
    } catch (err) {
      setError(errorMessage(err));
    }
    setBusy(false);
  }

  return (
    <section className={`${panel} p-6`} aria-labelledby="assign-title">
      <PanelHeader
        id="assign-title"
        title={r.assignee ? "Reassign" : "Assign"}
        subtitle={r.assignee ? `${r.assignee} has it now.` : "The student sees who's coming."}
      />
      <fieldset className="mt-4">
        <legend className="sr-only">Who should fix it?</legend>
        <div className="space-y-2">
          {staff.map((m) => (
            <label key={m.id} className={`${option(staffId === m.id)} flex items-center justify-between gap-3 p-3`}>
              <span className="flex items-center gap-3">
                <input
                  type="radio"
                  name="assignee"
                  value={m.id}
                  checked={staffId === m.id}
                  onChange={() => {
                    setStaffId(m.id);
                    setError("");
                  }}
                  className="sr-only"
                />
                <span className="text-sm font-medium">{m.name}</span>
                <span className="text-xs text-neutral-500">{m.trade}</span>
              </span>
              {m.trade === suggestedTrade && <span className="text-xs font-medium text-ocean">Suggested</span>}
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="mt-3 text-xs text-danger">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={assign}
        disabled={busy || staffId === current?.id}
        className={`${r.assignee ? btn.secondaryLg : btn.primaryLg} mt-4`}
      >
        {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
        {r.assignee ? "Reassign" : "Assign"} {staff.find((m) => m.id === staffId)?.name ?? ""}
      </button>
    </section>
  );
}

function Update({ request: r }: { request: AdminRequest }) {
  const { updateRequest } = useAdmin();
  const [status, setStatus] = useState<"in_progress" | "resolved">("resolved");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<{ note?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function save() {
    const result = requestUpdateSchema.safeParse({ requestId: r.id, status, note: note.trim() ? note : undefined });
    if (!result.success) {
      const e = fieldErrors(result.error);
      setErrors({ note: e.note, form: e.status });
      document.getElementById("update-note")?.focus();
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await updateRequest(result.data);
      setNote("");
    } catch (err) {
      setErrors({ form: errorMessage(err) });
    }
    setBusy(false);
  }

  return (
    <section className={`${panel} p-6`} aria-labelledby="update-title">
      <PanelHeader id="update-title" title="Post an update" subtitle="The student sees it in their request history." />
      <fieldset className="mt-4">
        <legend className="sr-only">Status</legend>
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["in_progress", "Still working"],
              ["resolved", "It's fixed"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className={`${option(status === value)} p-3 text-center text-sm font-medium`}>
              <input type="radio" name="status" className="sr-only" checked={status === value} onChange={() => setStatus(value)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <label htmlFor="update-note" className="mt-4 block text-sm font-medium">
        {status === "resolved" ? "What was done?" : "Note"}{" "}
        {status === "in_progress" && <span className="font-normal text-neutral-400">(optional)</span>}
      </label>
      <textarea
        id="update-note"
        rows={3}
        maxLength={500}
        value={note}
        onChange={(e) => {
          setNote(e.target.value);
          setErrors({});
        }}
        placeholder={status === "resolved" ? "e.g. Replaced the washer. Tap no longer drips." : "e.g. Waiting on a part, due Friday."}
        aria-invalid={Boolean(errors.note)}
        aria-describedby={errors.note ? "update-note-error" : undefined}
        className={`${input} mt-2 h-auto resize-none py-2.5 ${errors.note ? "border-danger focus:border-danger focus:ring-danger/15" : ""}`}
      />
      {errors.note && (
        <p id="update-note-error" className="mt-1.5 text-xs text-danger">
          {errors.note}
        </p>
      )}
      {errors.form && (
        <p role="alert" className="mt-3 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
          {errors.form}
        </p>
      )}
      <button type="button" onClick={save} disabled={busy} className={`${btn.primaryLg} mt-4`}>
        {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
        {status === "resolved" ? "Mark as fixed" : "Post update"}
      </button>
    </section>
  );
}
