"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle, Clock, Wallet } from "lucide-react";
import { formatCedis, formatDate } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import { btn } from "./ui";

/**
 * The one message that matters most about the account right now, shown at the
 * top of the Overview: waiting for approval, a document to fix, or a deposit due.
 */
export default function AccountBanner() {
  const { data, openPay } = useDashboard();
  if (!data) return null;
  const { student, booking } = data;

  if (student.status === "pending_review") {
    return (
      <Banner
        tone="info"
        icon={<Clock size={18} aria-hidden="true" />}
        title="We're checking your student details"
        text="The hall office usually approves accounts within 2 working days. You can book a room as soon as you're approved. We'll email and text you."
      />
    );
  }

  if (student.status === "action_required") {
    return (
      <Banner
        tone="warning"
        icon={<AlertTriangle size={18} aria-hidden="true" />}
        title="The hall office needs something from you"
        text={student.statusNote ?? "Please check your details."}
        action={
          <Link href="/dashboard/profile#documents" className={btn.primary}>
            Update your document
          </Link>
        }
      />
    );
  }

  if (booking?.status === "awaiting_payment") {
    return (
      <Banner
        tone="info"
        icon={<Wallet size={18} aria-hidden="true" />}
        title={`Pay ${formatCedis(booking.deposit)} by ${formatDate(booking.holdUntil)} to keep your bed`}
        text={`We're holding ${booking.bedLabel} in room ${booking.roomId} for you. If the deposit isn't paid by then, the bed goes back on the list.`}
        action={
          <button type="button" onClick={openPay} className={btn.primary}>
            Pay deposit
          </button>
        }
      />
    );
  }

  return null;
}

function Banner({
  tone,
  icon,
  title,
  text,
  action,
}: {
  tone: "info" | "warning";
  icon: ReactNode;
  title: string;
  text: string;
  action?: ReactNode;
}) {
  const colors =
    tone === "warning"
      ? "border-amber-200 bg-amber-50 [&_.icon]:bg-amber-100 [&_.icon]:text-amber-700"
      : "border-ocean/15 bg-aqua/25 [&_.icon]:bg-white [&_.icon]:text-ocean";
  return (
    <section
      aria-label="Account status"
      className={`flex flex-col gap-4 rounded-3xl border p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6 ${colors}`}
    >
      <span className="icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl">{icon}</span>
      <div className="min-w-0 flex-1">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-neutral-600">{text}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </section>
  );
}
