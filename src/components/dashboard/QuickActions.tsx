"use client";

import { ArrowUpRight, Download, Phone, Wallet, Wrench, type LucideIcon } from "lucide-react";
import { formatDate } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import { QuickActionsSkeleton } from "./Skeletons";
import { panel } from "./ui";

type Action = { icon: LucideIcon; title: string; text: string; onClick: () => void };

/** Shortcuts on the Overview. Only actions the student can take right now are shown. */
export default function QuickActions() {
  const { data, permissions, openPay, openReport, downloadReceipt, notify } = useDashboard();
  if (!data) return <QuickActionsSkeleton />;

  const latest = data.payments[0];
  const actions: Action[] = [];
  if (permissions.canPay) {
    actions.push({ icon: Wallet, title: "Pay fees", text: "MoMo or card, in parts", onClick: openPay });
  }
  if (permissions.canReport) {
    actions.push({ icon: Wrench, title: "Report a problem", text: "Get something fixed", onClick: openReport });
  }
  if (latest) {
    actions.push({
      icon: Download,
      title: "Latest receipt",
      text: `${latest.id}, ${formatDate(latest.date)}`,
      onClick: () => downloadReceipt(latest),
    });
  }
  actions.push({
    icon: Phone,
    title: "Hall office",
    text: data.hall.office.phone,
    onClick: () => notify(`Call the hall office on ${data.hall.office.phone}.`),
  });

  return (
    <section aria-label="Quick actions">
      <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
        {actions.map(({ icon: Icon, title, text, onClick }) => (
          <li key={title}>
            <button
              type="button"
              onClick={onClick}
              className={`${panel} group flex h-full w-full items-center gap-3.5 p-5 text-left transition-colors hover:bg-neutral-50`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ocean/10 text-ocean transition-colors group-hover:bg-ocean group-hover:text-white">
                <Icon size={16} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{title}</span>
                <span className="mt-0.5 block truncate text-xs text-neutral-500">{text}</span>
              </span>
              <ArrowUpRight
                size={16}
                className="hidden shrink-0 text-neutral-300 transition-colors group-hover:text-ocean sm:block"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
