"use client";

import { Plus, Wrench } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import type { RequestStatus } from "./data";
import { btn, panel, panelText, panelTitle } from "./ui";

const statusInfo: Record<RequestStatus, { label: string; dot: string; step: number }> = {
  open: { label: "Received", dot: "bg-neutral-400", step: 1 },
  "in-progress": { label: "In progress", dot: "bg-amber-500", step: 2 },
  resolved: { label: "Fixed", dot: "bg-ok", step: 3 },
};

const steps = ["Received", "Assigned", "Fixed"];

export default function Requests() {
  const { requests, openReport } = useDashboard();
  const openCount = requests.filter((r) => r.status !== "resolved").length;

  return (
    <section
      id="requests"
      aria-labelledby="requests-title"
      className={`${panel} scroll-mt-20 p-5`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="requests-title" className={panelTitle}>
            Maintenance requests
          </h2>
          <p className={`mt-0.5 ${panelText}`}>
            {openCount === 0 ? "Nothing waiting to be fixed." : `${openCount} still being handled`}
          </p>
        </div>
        <button type="button" onClick={openReport} className={btn.secondary}>
          <Plus aria-hidden="true" />
          New
        </button>
      </div>

      {requests.length === 0 ? (
        <div className="mt-5 rounded-2xl bg-neutral-50 px-6 py-10 text-center">
          <Wrench size={18} className="mx-auto text-neutral-400" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium">No requests yet</p>
          <p className={panelText}>If something breaks, report it here.</p>
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-100">
          {requests.map((r) => {
            const s = statusInfo[r.status];
            return (
              <li key={r.id} className="py-3.5 first:pt-1 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {r.title}
                      {r.urgent && (
                        <span className="ml-2 rounded-full bg-red-50 px-1.5 py-0.5 text-[11px] font-medium text-danger">
                          Urgent
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-500">
                      {r.id}, {r.category}, {r.date}
                      {r.assignee && `, with ${r.assignee}`}
                    </p>
                  </div>
                  <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-neutral-200 px-2 py-0.5 text-xs font-medium text-neutral-900">
                    <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
                    {s.label}
                  </span>
                </div>
                <ol className="mt-3 grid grid-cols-3 gap-1" aria-label={`Progress: ${s.label}`}>
                  {steps.map((label, i) => (
                    <li key={label}>
                      <span
                        className={`block h-1 rounded-full ${
                          i < s.step ? (r.status === "resolved" ? "bg-ok" : "bg-neutral-950") : "bg-neutral-100"
                        }`}
                        aria-hidden="true"
                      />
                      <span className="sr-only">
                        {label}: {i < s.step ? "done" : "not yet"}
                      </span>
                    </li>
                  ))}
                </ol>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
