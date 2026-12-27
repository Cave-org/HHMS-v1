"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, ChevronDown } from "lucide-react";
import type { NoticeTag } from "@/lib/domain/types";
import { formatDate, formatShortDate } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import { PanelHeader } from "./PageHeader";
import { panel, tab, tag, textLink } from "./ui";
import { NoticesSkeleton } from "./Skeletons";

type Filter = "All" | "Unread" | NoticeTag;
const filters: Filter[] = ["All", "Unread", "Maintenance", "Office", "Community"];

/**
 * Hostel notices.
 * "preview" is the Overview panel (expand one at a time); "full" is the Notices page.
 */
export default function Notices({ variant = "preview" }: { variant?: "preview" | "full" }) {
  const { data, unreadCount, markNoticesRead } = useDashboard();
  const full = variant === "full";
  // undefined = nothing chosen yet, so the newest notice starts open
  const [chosenId, setChosenId] = useState<string | null | undefined>(undefined);
  const [filter, setFilter] = useState<Filter>("All");
  if (!data) return <NoticesSkeleton full={full} rows={full ? 4 : 3} />;

  const notices = data.notices;
  const openId = chosenId === undefined ? (notices[0]?.id ?? null) : chosenId;
  const markNoticeRead = (id: string) => markNoticesRead([id]);
  const markAllNoticesRead = () => markNoticesRead(notices.filter((n) => n.unread).map((n) => n.id));

  const filtered = notices.filter((n) =>
    filter === "All" ? true : filter === "Unread" ? n.unread : n.tag === filter,
  );
  const shown = full ? filtered : notices.slice(0, 3);

  const markAll = unreadCount > 0 && (
    <button
      type="button"
      onClick={markAllNoticesRead}
      className="h-8 shrink-0 rounded-lg px-2.5 text-sm font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
    >
      Mark all read
    </button>
  );

  return (
    <section aria-labelledby="notices-title" className={`${panel} p-6`}>
      <PanelHeader
        id="notices-title"
        title={full ? "All notices" : "Hostel notices"}
        subtitle={unreadCount ? `${unreadCount} unread` : "You're all caught up."}
        action={
          full ? (
            markAll
          ) : (
            <Link href="/dashboard/notices" className={`${textLink} -mr-2`}>
              View all
              <ArrowRight aria-hidden="true" />
            </Link>
          )
        }
      />

      {full && (
        <div role="group" aria-label="Filter notices" className="mt-6 flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={tab(filter === f)}
            >
              {f}
              {f === "Unread" && unreadCount > 0 && (
                <span className={`text-xs ${filter === f ? "text-white/75" : "text-neutral-400"}`}>{unreadCount}</span>
              )}
            </button>
          ))}
        </div>
      )}

      {shown.length === 0 ? (
        <p className="mt-6 rounded-2xl bg-neutral-50 px-6 py-12 text-center text-sm text-neutral-500">
          {filter === "Unread" ? "No unread notices." : "No notices here yet."}
        </p>
      ) : full ? (
        <ul className="mt-4 divide-y divide-neutral-100">
          {shown.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => n.unread && markNoticeRead(n.id)}
                className="flex w-full gap-4 py-6 text-left last:pb-0"
              >
                <span
                  className={`mt-2 h-2 w-2 shrink-0 rounded-full ${n.unread ? "bg-ocean" : "bg-neutral-200"}`}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                    <span className={`text-[15px] ${n.unread ? "font-semibold" : "font-medium text-neutral-800"}`}>
                      {n.title}
                      {n.unread && <span className="sr-only"> (unread)</span>}
                    </span>
                    <span className={tag}>{n.tag}</span>
                  </span>
                  <span className="mt-2 block max-w-[65ch] text-sm leading-relaxed text-neutral-600">{n.body}</span>
                  <span className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-neutral-400">
                    {n.eventDate && (
                      <span className="inline-flex items-center gap-1 font-medium text-ocean-ink">
                        <CalendarDays size={13} aria-hidden="true" />
                        Happens {formatDate(n.eventDate)}
                      </span>
                    )}
                    Posted {formatShortDate(n.date)}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-4 space-y-1.5">
          {shown.map((n) => {
            const expanded = openId === n.id;
            return (
              <li key={n.id}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  onClick={() => {
                    setChosenId(expanded ? null : n.id);
                    if (n.unread) markNoticeRead(n.id);
                  }}
                  className={`w-full rounded-2xl p-4 text-left transition-colors ${
                    expanded ? "bg-neutral-50" : "hover:bg-neutral-50"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${n.unread ? "bg-ocean" : "bg-transparent"}`}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm ${n.unread ? "font-medium" : "text-neutral-700"}`}>
                        {n.title}
                        {n.unread && <span className="sr-only"> (unread)</span>}
                      </p>
                      <p className="mt-2 flex items-center gap-2 text-xs text-neutral-500">
                        <span className={tag}>{n.tag}</span>
                        {n.eventDate ? (
                          <span className="inline-flex items-center gap-1 text-ocean-ink">
                            <CalendarDays size={12} aria-hidden="true" />
                            {formatShortDate(n.eventDate)}
                          </span>
                        ) : (
                          formatShortDate(n.date)
                        )}
                      </p>
                      {expanded && (
                        <p className="animate-fade mt-3 text-sm leading-relaxed text-neutral-600">{n.body}</p>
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
      )}
    </section>
  );
}
