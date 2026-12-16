"use client";

import { ArrowUpRight, Download, Phone, Wallet, Wrench, type LucideIcon } from "lucide-react";
import { useDashboard } from "./DashboardStore";
import { panel } from "./ui";

export default function QuickActions() {
  const { openPay, openReport, payments, downloadReceipt, notify, balance } = useDashboard();
  const latest = payments[0];

  const actions: { icon: LucideIcon; title: string; text: string; onClick: () => void }[] = [
    {
      icon: Wallet,
      title: "Pay fees",
      text: balance > 0 ? "MoMo or card, in parts" : "You're all paid up",
      onClick: openPay,
    },
    { icon: Wrench, title: "Report a problem", text: "Get something fixed", onClick: openReport },
    {
      icon: Download,
      title: "Latest receipt",
      text: latest ? `${latest.id}, ${latest.date}` : "No payments yet",
      onClick: () => latest && downloadReceipt(latest),
    },
    {
      icon: Phone,
      title: "Hostel office",
      text: "+233 00 000 0000",
      onClick: () => notify("Calling isn't connected yet. Use the number shown."),
    },
  ];

  return (
    <section aria-label="Quick actions">
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {actions.map(({ icon: Icon, title, text, onClick }) => (
          <li key={title}>
            <button
              type="button"
              onClick={onClick}
              className={`${panel} group relative flex h-full w-full items-center gap-3 p-4 text-left transition-colors hover:bg-neutral-50`}
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-900 transition-colors group-hover:bg-accent-soft">
                <Icon size={16} aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-medium">{title}</span>
                <span className="block truncate text-xs text-neutral-500">{text}</span>
              </span>
              <ArrowUpRight
                size={16}
                className="hidden shrink-0 text-neutral-300 transition-colors group-hover:text-neutral-950 sm:block"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
