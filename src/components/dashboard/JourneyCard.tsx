"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import type { DashboardSnapshot } from "@/lib/domain/types";
import { formatCedis, formatDate } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import { PanelHeader } from "./PageHeader";
import { btn, panel } from "./ui";

type StepState = "done" | "current" | "upcoming";
type Step = { title: string; text: string; state: StepState };

/** The path from sign-up to moving in, worked out from the account's real state. */
function journey(data: DashboardSnapshot): Step[] {
  const { student, booking, room } = data;
  const approved = student.status === "approved";
  const booked = Boolean(booking);
  const confirmed = booking?.status === "confirmed";

  const approvalText =
    student.status === "action_required"
      ? "The office needs a new document from you."
      : approved
        ? "Your student details are verified."
        : "The hall office is checking your student details.";

  return [
    { title: "Create your account", text: "Done when you signed up.", state: "done" },
    { title: "Get approved", text: approvalText, state: approved ? "done" : "current" },
    {
      title: "Book a room",
      text: booked ? `${booking!.bedLabel}, room ${booking!.roomId}.` : "Choose a room and a bed for the semester.",
      state: booked ? "done" : approved ? "current" : "upcoming",
    },
    {
      title: "Pay your deposit",
      text: booking
        ? confirmed
          ? "Deposit received."
          : `${formatCedis(booking.deposit)} by ${formatDate(booking.holdUntil)}.`
        : "Confirms your booking.",
      state: confirmed ? "done" : booked ? "current" : "upcoming",
    },
    { title: "Move in", text: "Collect your key at the hall office.", state: room ? "done" : confirmed ? "current" : "upcoming" },
  ];
}

export default function JourneyCard() {
  const { data, permissions, openPay } = useDashboard();
  if (!data) return null;
  const steps = journey(data);

  return (
    <section aria-labelledby="journey-title" className={`${panel} p-6`}>
      <PanelHeader id="journey-title" title="Getting settled" subtitle="Your steps to moving in." />
      <ol className="mt-6">
        {steps.map((step, i) => (
          <li key={step.title} className="relative flex gap-4 pb-6 last:pb-0">
            {i < steps.length - 1 && (
              <span
                aria-hidden="true"
                className={`absolute left-[13px] top-8 h-[calc(100%-28px)] w-0.5 rounded-full ${step.state === "done" ? "bg-ocean/40" : "bg-neutral-100"}`}
              />
            )}
            <span
              aria-hidden="true"
              className={`relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                step.state === "done"
                  ? "bg-ocean text-white"
                  : step.state === "current"
                    ? "bg-white text-ocean ring-2 ring-ocean"
                    : "bg-neutral-100 text-neutral-400"
              }`}
            >
              {step.state === "done" ? <Check size={14} /> : i + 1}
            </span>
            <div className="min-w-0 pt-0.5">
              <p className={`text-sm font-medium ${step.state === "upcoming" ? "text-neutral-400" : ""}`}>
                {step.title}
                <span className="sr-only">
                  {step.state === "done" ? " (done)" : step.state === "current" ? " (current step)" : " (not yet)"}
                </span>
              </p>
              <p className={`mt-0.5 text-sm ${step.state === "upcoming" ? "text-neutral-400" : "text-neutral-500"}`}>
                {step.text}
              </p>
            </div>
          </li>
        ))}
      </ol>
      {(permissions.canBook || data.booking?.status === "awaiting_payment") && (
        <div className="mt-6 border-t border-neutral-100 pt-6">
          {permissions.canBook ? (
            <Link href="/dashboard/book" className={btn.primary}>
              Book a room
            </Link>
          ) : (
            <button type="button" onClick={openPay} className={btn.primary}>
              Pay deposit
            </button>
          )}
        </div>
      )}
    </section>
  );
}
