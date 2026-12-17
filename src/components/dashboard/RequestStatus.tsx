import type { MaintenanceRequest, RequestStatus } from "@/lib/domain/types";

/** How each request status looks. One place, so the list and detail page always agree. */
export const requestStatusInfo: Record<RequestStatus, { label: string; badge: string; dot: string; step: number }> = {
  open: { label: "Received", badge: "bg-neutral-100 text-neutral-700", dot: "bg-neutral-400", step: 1 },
  in_progress: { label: "In progress", badge: "bg-aqua/35 text-ocean-ink", dot: "bg-ocean", step: 2 },
  resolved: { label: "Fixed", badge: "bg-mint text-emerald-800", dot: "bg-ok", step: 3 },
  cancelled: { label: "Cancelled", badge: "bg-neutral-100 text-neutral-500", dot: "bg-neutral-300", step: 0 },
};

const steps = ["Received", "Assigned", "Fixed"];

export function RequestStatusBadge({ status }: { status: RequestStatus }) {
  const s = requestStatusInfo[status];
  return (
    <span className={`flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${s.badge}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export function RequestProgress({ request, labelled }: { request: MaintenanceRequest; labelled?: boolean }) {
  if (request.status === "cancelled") return null;
  const s = requestStatusInfo[request.status];
  return (
    <ol className="grid grid-cols-3 gap-1.5" aria-label={`Progress: ${s.label}`}>
      {steps.map((label, i) => {
        const done = i < s.step;
        return (
          <li key={label}>
            <span
              className={`block h-1.5 rounded-full ${
                done ? (request.status === "resolved" ? "bg-ok" : "bg-ocean") : "bg-neutral-100"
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
