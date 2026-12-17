"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight, Plus, Wrench } from "lucide-react";
import type { MaintenanceRequest } from "@/lib/domain/types";
import { formatDate } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import EmptyState from "./EmptyState";
import { PanelHeader } from "./PageHeader";
import { RequestProgress, RequestStatusBadge } from "./RequestStatus";
import { RequestsSkeleton } from "./Skeletons";
import { btn, panel, tab, textLink } from "./ui";

type Filter = "all" | "active" | "fixed";

function RequestRow({ request, full }: { request: MaintenanceRequest; full?: boolean }) {
  const latest = request.updates[request.updates.length - 1];
  return (
    <li>
      <Link
        href={`/dashboard/requests/${encodeURIComponent(request.id)}`}
        className={`group -mx-3 block rounded-2xl px-3 transition-colors hover:bg-neutral-50 ${full ? "py-5" : "py-4"}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-medium">
              {request.title}
              {request.urgent && request.status !== "cancelled" && (
                <span className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-[11px] font-medium text-danger">
                  Urgent
                </span>
              )}
            </p>
            <p className="mt-1 text-xs text-neutral-500">
              {request.id}, {request.category}, {formatDate(request.createdAt)}
              {request.assignee && `, with ${request.assignee}`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <RequestStatusBadge status={request.status} />
            <ChevronRight
              size={16}
              className="text-neutral-300 transition-colors group-hover:text-neutral-500"
              aria-hidden="true"
            />
          </div>
        </div>

        {full && latest && (
          <p className="mt-3 text-sm text-neutral-500">
            <span className="font-medium text-neutral-800">Latest: </span>
            {latest.text}
          </p>
        )}

        <div className="mt-4">
          <RequestProgress request={request} labelled={full} />
        </div>
      </Link>
    </li>
  );
}

/**
 * Maintenance requests.
 * "preview" shows the latest few on the Overview page; "full" is the Requests page.
 */
export default function Requests({ variant = "preview" }: { variant?: "preview" | "full" }) {
  const { data, permissions, openReport } = useDashboard();
  const [filter, setFilter] = useState<Filter>("all");
  const full = variant === "full";

  if (!data) return <RequestsSkeleton full={full} rows={full ? 4 : 3} />;

  if (full && !permissions.canReport && data.requests.length === 0) {
    return (
      <EmptyState
        icon={Wrench}
        title="Nothing to report yet"
        text="Once you've moved into your room, you can report problems here and follow them until they're fixed."
        action={
          permissions.canBook ? (
            <Link href="/dashboard/book" className={btn.primary}>
              Book a room
            </Link>
          ) : undefined
        }
      />
    );
  }

  const requests = data.requests;
  const active = requests.filter((r) => r.status === "open" || r.status === "in_progress");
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
            permissions.canReport && (
              <button type="button" onClick={openReport} className={btn.primary}>
                <Plus aria-hidden="true" />
                New request
              </button>
            )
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
        <EmptyState
          plain
          icon={Wrench}
          title={requests.length === 0 ? "No requests yet" : "Nothing here"}
          text="If something in your room breaks, report it and we'll track it here."
        />
      ) : (
        <ul className={`divide-y divide-neutral-100 ${full ? "mt-3" : "mt-3"}`}>
          {shown.map((r) => (
            <RequestRow key={r.id} request={r} full={full} />
          ))}
        </ul>
      )}
    </section>
  );
}
