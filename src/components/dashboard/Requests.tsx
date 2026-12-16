"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Plus, Wrench } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import type { MaintenanceRequest, RequestStatus } from "./data";
import { PanelHeader } from "./PageHeader";
import { btn, panel, tab, textLink } from "./ui";
import { RequestsSkeleton } from "./Skeletons";

const statusInfo: Record<RequestStatus, { label: string; badge: string; dot: string; step: number }> = {
  open: { label: "Received", badge: "bg-neutral-100 text-neutral-700", dot: "bg-neutral-400", step: 1 },
  "in-progress": { label: "In progress", badge: "bg-aqua/35 text-ocean-ink", dot: "bg-ocean", step: 2 },
  resolved: { label: "Fixed", badge: "bg-mint text-emerald-800", dot: "bg-ok", step: 3 },
};

const steps = ["Received", "Assigned", "Fixed"];

type Filter = "all" | "active" | "fixed";

function StatusBadge({ status }: { status: RequestStatus }) {
  const s = statusInfo[status];
  return (
    <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

function Progress({ r, labelled }: { r: MaintenanceRequest; labelled?: boolean }) {
  const s = statusInfo[r.status];
  return (
    <ol className="grid grid-cols-3 gap-1.5" aria-label={`Progress: ${s.label}`}>
      {steps.map((label, i) => {
        const done = i < s.step;
        return (
          <li key={label}>
            <span
              className={`block h-1.5 rounded-full ${
                done ? (r.status === "resolved" ? "bg-ok" : "bg-ocean") : "bg-neutral-100"
              }`}
              aria-hidden="true"
            />
            {labelled ? (
              <span className={`mt-2 block text-xs ${done ? "font-medium text-neutral-800" : "text-neutral-400"}`}>
                {label}
              </span>
            ) : (
              <span className="sr-only">
                {label}: {done ? "done" : "not yet"}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function RequestRow({ r, full }: { r: MaintenanceRequest; full?: boolean }) {
  return (
    <li className={full ? "py-6 first:pt-2 last:pb-0" : "py-5 first:pt-1 last:pb-0"}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium">
            {r.title}
            {r.urgent && (
              <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-danger">
                Urgent
              </span>
            )}
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            {r.id}, {r.category}, {r.date}
            {r.assignee && `, with ${r.assignee}`}
          </p>
        </div>
        <StatusBadge status={r.status} />
      </div>

      {full && (r.details || r.updated) && (
        <div className="mt-4 space-y-1.5 text-sm">
          {r.details && <p className="text-neutral-600">{r.details}</p>}
          {r.updated && (
            <p className="text-neutral-500">
              <span className="font-medium text-neutral-800">Latest: </span>
              {r.updated}
            </p>
          )}
        </div>
      )}

      <div className="mt-4">
        <Progress r={r} labelled={full} />
      </div>
    </li>
  );
}

/**
 * Maintenance requests.
 * "preview" shows the latest few on the Overview page; "full" is the Requests page.
 */
export default function Requests({ variant = "preview" }: { variant?: "preview" | "full" }) {
  const { ready, requests, openReport } = useDashboard();
  const [filter, setFilter] = useState<Filter>("all");
  const full = variant === "full";
  if (!ready) return <RequestsSkeleton full={full} rows={full ? 4 : 3} />;

  const active = requests.filter((r) => r.status !== "resolved");
  const fixed = requests.filter((r) => r.status === "resolved");
  const filtered = filter === "active" ? active : filter === "fixed" ? fixed : requests;
  const shown = full ? filtered : requests.slice(0, 3);

  const filters: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "All", count: requests.length },
    { id: "active", label: "Being handled", count: active.length },
    { id: "fixed", label: "Fixed", count: fixed.length },
  ];

  return (
    <section aria-labelledby="requests-title" className={`${panel} p-6`}>
      <PanelHeader
        id="requests-title"
        title={full ? "All requests" : "Maintenance requests"}
        subtitle={active.length === 0 ? "Nothing waiting to be fixed." : `${active.length} still being handled`}
        action={
          full ? (
            <button type="button" onClick={openReport} className={btn.primary}>
              <Plus aria-hidden="true" />
              New request
            </button>
          ) : (
            <Link href="/dashboard/requests" className={`${textLink} -mr-2`}>
              View all
              <ArrowRight aria-hidden="true" />
            </Link>
          )
        }
      />

      {full && (
        <div role="group" aria-label="Filter requests" className="mt-6 flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={tab(filter === f.id)}
            >
              {f.label}
              <span className={`text-xs ${filter === f.id ? "text-white/75" : "text-neutral-400"}`}>{f.count}</span>
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <div className="mt-6 rounded-2xl bg-neutral-50 px-6 py-12 text-center">
          <Wrench size={18} className="mx-auto text-neutral-400" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium">
            {requests.length === 0 ? "No requests yet" : "Nothing here"}
          </p>
          <p className="mt-1 text-sm text-neutral-500">If something breaks, report it and we&apos;ll track it here.</p>
        </div>
      ) : (
        <ul className={`divide-y divide-neutral-100 ${full ? "mt-4" : "mt-5"}`}>
          {shown.map((r) => (
            <RequestRow key={r.id} r={r} full={full} />
          ))}
        </ul>
      )}
    </section>
  );
}
