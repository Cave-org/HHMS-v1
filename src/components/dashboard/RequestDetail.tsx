"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Camera, Loader2, SearchX } from "lucide-react";
import { errorMessage } from "@/lib/api";
import type { MaintenanceRequest, RequestUpdate } from "@/lib/domain/types";
import { formatDateTime } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import EmptyState from "./EmptyState";
import { PanelHeader } from "./PageHeader";
import { RequestProgress, RequestStatusBadge } from "./RequestStatus";
import { RequestsSkeleton } from "./Skeletons";
import { btn, panel } from "./ui";

const who: Record<RequestUpdate["by"], string> = { student: "You", office: "Hall office", staff: "Maintenance" };

export default function RequestDetail() {
  const params = useParams<{ id: string }>();
  const { data } = useDashboard();
  if (!data) return <RequestsSkeleton full rows={2} />;

  const id = decodeURIComponent(params.id ?? "");
  const request = data.requests.find((r) => r.id === id);
  if (!request) {
    return (
      <EmptyState
        icon={SearchX}
        title="We couldn't find that request"
        text="It may have been removed, or the link is wrong."
        action={
          <Link href="/dashboard/requests" className={btn.primary}>
            See all requests
          </Link>
        }
      />
    );
  }
  return <Detail request={request} />;
}

function Detail({ request }: { request: MaintenanceRequest }) {
  const { cancelRequest, confirmFixed, notify } = useDashboard();
  const [busy, setBusy] = useState<"cancel" | "fixed" | "broken" | null>(null);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [error, setError] = useState("");

  async function run(kind: "cancel" | "fixed" | "broken") {
    setBusy(kind);
    setError("");
    try {
      if (kind === "cancel") {
        await cancelRequest(request.id);
        notify(`Request ${request.id} cancelled`);
      } else {
        await confirmFixed(request.id, kind === "fixed");
        notify(kind === "fixed" ? "Thanks for confirming" : "Request reopened. The office has been told.");
      }
      setConfirmingCancel(false);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(null);
    }
  }

  const updates = [...request.updates].reverse(); // newest first

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <section aria-labelledby="request-title" className={`${panel} p-6`}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs text-neutral-500">
                {request.id}, {request.category}
              </p>
              <h2 id="request-title" className="mt-1 text-xl font-semibold tracking-[-0.02em]">
                {request.title}
              </h2>
            </div>
            <div className="flex items-center gap-2">
              {request.urgent && request.status !== "cancelled" && (
                <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-danger">Urgent</span>
              )}
              <RequestStatusBadge status={request.status} />
            </div>
          </div>
          <div className="mt-6">
            <RequestProgress request={request} labelled />
          </div>
          {request.details && <p className="mt-6 text-sm leading-relaxed text-neutral-700">{request.details}</p>}
          {request.hasPhoto && (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
              <Camera size={14} aria-hidden="true" />
              Photo attached
            </p>
          )}
        </section>

        <section aria-labelledby="timeline-title" className={`${panel} p-6`}>
          <PanelHeader id="timeline-title" title="Updates" subtitle="Newest first." />
          <ol className="mt-6">
            {updates.map((u, i) => (
              <li key={`${u.at}-${i}`} className="relative flex gap-4 pb-6 last:pb-0">
                {i < updates.length - 1 && (
                  <span aria-hidden="true" className="absolute left-[5px] top-4 h-[calc(100%-8px)] w-0.5 rounded-full bg-neutral-100" />
                )}
                <span
                  aria-hidden="true"
                  className={`relative mt-1.5 h-3 w-3 shrink-0 rounded-full ${i === 0 ? "bg-ocean" : "bg-neutral-200"}`}
                />
                <div className="min-w-0">
                  <p className="text-sm text-neutral-800">{u.text}</p>
                  <p className="mt-1 text-xs text-neutral-500">
                    {who[u.by]}, {formatDateTime(u.at)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <div className="space-y-6">
        {request.status === "open" && (
          <section aria-labelledby="cancel-title" className={`${panel} p-6`}>
            <PanelHeader id="cancel-title" title="Don't need this any more?" subtitle="You can cancel until someone starts on it." />
            <div className="mt-5 flex flex-wrap gap-2">
              {confirmingCancel ? (
                <>
                  <button type="button" onClick={() => run("cancel")} disabled={busy !== null} className={`${btn.primary} bg-danger hover:bg-danger/85`}>
                    {busy === "cancel" && <Loader2 className="animate-spin" aria-hidden="true" />}
                    Yes, cancel it
                  </button>
                  <button type="button" onClick={() => setConfirmingCancel(false)} disabled={busy !== null} className={btn.secondary}>
                    Keep it
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmingCancel(true)} className={btn.secondary}>
                  Cancel request
                </button>
              )}
            </div>
          </section>
        )}

        {request.status === "resolved" && !request.studentConfirmed && (
          <section aria-labelledby="fixed-title" className="rounded-3xl bg-mint p-6">
            <PanelHeader id="fixed-title" title="Is it working now?" subtitle="Let the office know so they can close this." />
            <div className="mt-5 flex flex-wrap gap-2">
              <button type="button" onClick={() => run("fixed")} disabled={busy !== null} className={btn.primary}>
                {busy === "fixed" && <Loader2 className="animate-spin" aria-hidden="true" />}
                Yes, it&apos;s fixed
              </button>
              <button type="button" onClick={() => run("broken")} disabled={busy !== null} className={`${btn.secondary} bg-white hover:bg-white/70`}>
                {busy === "broken" && <Loader2 className="animate-spin" aria-hidden="true" />}
                Still not working
              </button>
            </div>
          </section>
        )}

        {error && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}

        <Link href="/dashboard/requests" className={btn.ghost}>
          <ArrowLeft aria-hidden="true" />
          All requests
        </Link>
      </div>
    </div>
  );
}
