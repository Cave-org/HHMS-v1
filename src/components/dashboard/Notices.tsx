"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import { panel, panelText, panelTitle } from "./ui";

export default function Notices() {
  const { notices, unreadCount, markNoticeRead, markAllNoticesRead } = useDashboard();
  const [openId, setOpenId] = useState<string | null>(notices[0]?.id ?? null);

  return (
    <section
      id="notices"
      aria-labelledby="notices-title"
      className={`${panel} scroll-mt-20 p-5`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="notices-title" className={panelTitle}>
            Hostel notices
          </h2>
          <p className={`mt-0.5 ${panelText}`}>
            {unreadCount ? `${unreadCount} unread` : "You're all caught up."}
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllNoticesRead}
            className="h-8 shrink-0 rounded-lg px-2.5 text-sm font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
          >
            Mark all read
          </button>
        )}
      </div>

      <ul className="mt-3 space-y-1">
        {notices.map((n) => {
          const expanded = openId === n.id;
          return (
            <li key={n.id}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => {
                  setOpenId(expanded ? null : n.id);
                  if (n.unread) markNoticeRead(n.id);
                }}
                className={`w-full rounded-2xl p-3 text-left transition-colors ${
                  expanded ? "bg-neutral-50" : "hover:bg-neutral-50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${n.unread ? "bg-neutral-950" : "bg-transparent"}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <p className={`text-sm ${n.unread ? "font-medium" : "text-neutral-700"}`}>
                      {n.title}
                      {n.unread && <span className="sr-only"> (unread)</span>}
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-neutral-500">
                      <span className="rounded-full bg-accent-soft px-2 py-0.5 font-medium text-neutral-900">
                        {n.tag}
                      </span>
                      {n.date}
                    </p>
                    {expanded && (
                      <p className="animate-fade mt-2 text-sm leading-relaxed text-neutral-600">
                        {n.body}
                      </p>
                    )}
                  </div>
                  <ChevronDown
                    size={16}
                    className={`mt-0.5 shrink-0 text-neutral-400 transition-transform ${expanded ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
