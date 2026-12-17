"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, CreditCard, Download, Loader2, Smartphone } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { errorMessage } from "@/lib/api";
import type { Payment, PaymentMethod } from "@/lib/domain/types";
import { cedisToPesewas, formatCedis, formatDate, pesewasToCedis } from "@/lib/format";
import { fieldErrors } from "@/lib/validation/common";
import { paymentSchema } from "@/lib/validation/schemas";
import { useDashboard } from "./DashboardStore";
import { btn, input, option } from "./ui";

type Stage = "form" | "confirm" | "done";

// Logos live in public/images/payments. If one fails to load, a coloured tile shows instead.
const methods: { value: PaymentMethod; label: string; tint: string; logo?: string }[] = [
  { value: "MTN MoMo", label: "MTN MoMo", tint: "bg-[#ffcc00] text-neutral-950", logo: "/images/payments/mtn.png" },
  { value: "Telecel Cash", label: "Telecel Cash", tint: "bg-[#e60000] text-white", logo: "/images/payments/telecel.png" },
  { value: "AT Money", label: "AT Money", tint: "bg-[#0047ba] text-white", logo: "/images/payments/at.png" },
  { value: "Card", label: "Bank card", tint: "bg-neutral-100 text-neutral-900" },
];

function MethodLogo({ m }: { m: (typeof methods)[number] }) {
  const [failed, setFailed] = useState(false);
  if (m.logo && !failed) {
    return (
      <span className="flex h-8 w-8 shrink-0 overflow-hidden rounded-lg">
        <Image src={m.logo} alt="" width={64} height={64} className="h-full w-full object-cover" onError={() => setFailed(true)} />
      </span>
    );
  }
  return (
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${m.tint}`}>
      {m.value === "Card" ? <CreditCard size={14} /> : <Smartphone size={14} />}
    </span>
  );
}

export default function PayDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, balance, pay, downloadReceipt } = useDashboard();
  const [stage, setStage] = useState<Stage>("form");
  const [mode, setMode] = useState<"full" | "part">("full");
  const [partCedis, setPartCedis] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("MTN MoMo");
  const [phone, setPhone] = useState<string | null>(null); // null = use the student's number
  const [errors, setErrors] = useState<{ amount?: string; phone?: string; form?: string }>({});
  const [busy, setBusy] = useState(false);
  // Kept after paying: the balance (and so the computed amount) changes once paid.
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState(false);

  const billing = data?.billing ?? null;
  const booking = data?.booking ?? null;
  const depositDue = booking?.status === "awaiting_payment";
  const minimum = billing?.minimumPayment ?? 0;
  const momoNumber = phone ?? data?.student.phone ?? "";
  const amount = mode === "full" ? balance : cedisToPesewas(Number(partCedis) || 0);
  const isMomo = method !== "Card";

  function reset() {
    setStage("form");
    setMode("full");
    setPartCedis("");
    setMethod("MTN MoMo");
    setPhone(null);
    setErrors({});
    setBusy(false);
    setConfirmedBooking(false);
  }

  function close() {
    if (busy) return; // don't lose a payment in flight
    onClose();
    setTimeout(reset, 250); // after the closing animation, so nothing jumps
  }

  function review() {
    const result = paymentSchema({ balance, minimum }).safeParse({
      amount,
      method,
      phone: isMomo ? momoNumber : undefined,
    });
    if (!result.success) {
      const e = fieldErrors(result.error);
      setErrors({ amount: e.amount, phone: e.phone, form: e.method });
      document.getElementById(e.amount ? "part-amount" : "momo-phone")?.focus();
      return;
    }
    setErrors({});
    setStage("confirm");
  }

  async function confirm() {
    setBusy(true);
    setErrors({});
    try {
      // TODO(backend): the real flow starts a payment with the provider and waits
      // for its webhook before marking the payment successful.
      const payment = await pay({ amount, method, phone: isMomo ? momoNumber : undefined });
      setConfirmedBooking(depositDue);
      setReceipt(payment);
      setStage("done");
    } catch (err) {
      setErrors({ form: errorMessage(err) });
      setStage("form");
    } finally {
      setBusy(false);
    }
  }

  if (!billing || !data) {
    return (
      <Modal open={open} onClose={close} title="Nothing to pay yet">
        <p className="text-sm text-neutral-500">Fees show up here once you&apos;ve booked a room for the semester.</p>
        <button type="button" onClick={close} className={`${btn.primaryLg} mt-6`}>
          Close
        </button>
      </Modal>
    );
  }

  if (balance === 0 && stage === "form") {
    return (
      <Modal open={open} onClose={close} title="You're all paid up">
        <p className="text-sm text-neutral-500">There&apos;s nothing to pay for the {billing.period.toLowerCase()}.</p>
        <button type="button" onClick={close} className={`${btn.primaryLg} mt-6`}>
          Close
        </button>
      </Modal>
    );
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title={stage === "done" ? "Payment received" : depositDue ? "Pay your deposit" : "Pay hostel fees"}
      description={
        stage === "form"
          ? depositDue
            ? `Pay at least ${formatCedis(minimum)} by ${formatDate(booking!.holdUntil)} to confirm your booking.`
            : `${billing.period}. Balance ${formatCedis(balance)}.`
          : undefined
      }
    >
      {stage === "form" && (
        <div className="space-y-6">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Amount</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["full", "part"] as const).map((m) => (
                <label key={m} className={option(mode === m)}>
                  <input
                    type="radio"
                    name="amount-mode"
                    className="sr-only"
                    checked={mode === m}
                    onChange={() => {
                      setMode(m);
                      setErrors({});
                      if (m === "part" && depositDue && !partCedis) setPartCedis(String(pesewasToCedis(minimum)));
                    }}
                  />
                  <span className="block text-sm font-medium">
                    {m === "full" ? "Full balance" : depositDue ? "Deposit or more" : "Part payment"}
                  </span>
                  <span className="mt-0.5 block text-sm text-neutral-500">
                    {m === "full" ? formatCedis(balance) : `From ${formatCedis(Math.min(minimum, balance))}`}
                  </span>
                </label>
              ))}
            </div>
            {mode === "part" && (
              <div className="animate-rise mt-2.5">
                <div className="relative">
                  <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-500">
                    GH₵
                  </span>
                  <label htmlFor="part-amount" className="sr-only">
                    Amount to pay in cedis
                  </label>
                  <input
                    id="part-amount"
                    inputMode="decimal"
                    autoComplete="off"
                    placeholder={`${pesewasToCedis(Math.min(minimum, balance))} to ${pesewasToCedis(balance)}`}
                    value={partCedis}
                    aria-invalid={Boolean(errors.amount)}
                    aria-describedby={errors.amount ? "amount-error" : undefined}
                    onChange={(e) => {
                      // digits and one decimal point, up to 2 decimals
                      const v = e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
                      setPartCedis(v.replace(/^(\d*\.\d{0,2}).*$/, "$1"));
                      setErrors((x) => ({ ...x, amount: undefined }));
                    }}
                    className={`${input} pl-12`}
                  />
                </div>
                {errors.amount && (
                  <p id="amount-error" className="mt-1.5 text-xs text-danger">
                    {errors.amount}
                  </p>
                )}
              </div>
            )}
          </fieldset>

          <fieldset>
            <legend className="mb-2 text-sm font-medium">Payment method</legend>
            <div className="grid grid-cols-2 gap-2">
              {methods.map((m) => (
                <label key={m.value} className={`${option(method === m.value)} flex items-center gap-2.5 p-3`}>
                  <input
                    type="radio"
                    name="method"
                    className="sr-only"
                    checked={method === m.value}
                    onChange={() => {
                      setMethod(m.value);
                      setErrors({});
                    }}
                  />
                  <span aria-hidden="true">
                    <MethodLogo m={m} />
                  </span>
                  <span className="text-sm font-medium">{m.label}</span>
                </label>
              ))}
            </div>
            {isMomo ? (
              <div className="mt-2.5">
                <label htmlFor="momo-phone" className="sr-only">
                  Mobile Money number
                </label>
                <input
                  id="momo-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="Mobile Money number"
                  value={momoNumber}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setErrors((x) => ({ ...x, phone: undefined }));
                  }}
                  className={input}
                />
                {errors.phone && (
                  <p id="phone-error" className="mt-1.5 text-xs text-danger">
                    {errors.phone}
                  </p>
                )}
              </div>
            ) : (
              <p className="mt-2.5 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-500">
                You&apos;ll enter your card details on the payment provider&apos;s secure page. Harmony never sees your card number.
              </p>
            )}
          </fieldset>

          {errors.form && (
            <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-danger">
              {errors.form}
            </p>
          )}

          <button type="button" onClick={review} className={btn.primaryLg}>
            {amount > 0 ? `Pay ${formatCedis(amount)}` : "Pay"}
          </button>
        </div>
      )}

      {stage === "confirm" && (
        <div className="animate-rise text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-aqua/40 text-ocean">
            {isMomo ? <Smartphone size={20} aria-hidden="true" /> : <CreditCard size={20} aria-hidden="true" />}
          </span>
          <p className="mt-4 text-base font-medium">
            {isMomo ? "Approve the payment on your phone" : "Finish on the secure payment page"}
          </p>
          <p className="mx-auto mt-1.5 max-w-xs text-sm text-neutral-500">
            {isMomo
              ? `We've sent a ${formatCedis(amount)} request to ${momoNumber}. Enter your ${method} PIN when the prompt appears. Never share your PIN with anyone, including Harmony staff.`
              : `Complete your ${formatCedis(amount)} card payment, then come back here.`}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setStage("form")} disabled={busy} className={btn.secondaryLg}>
              Change details
            </button>
            <button type="button" onClick={confirm} disabled={busy} className={btn.primaryLg}>
              {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
              {busy ? "Checking payment" : "I've approved it"}
            </button>
          </div>
        </div>
      )}

      {stage === "done" && receipt && (
        <div className="animate-rise text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-mint text-ok">
            <CheckCircle2 size={22} aria-hidden="true" />
          </span>
          <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{formatCedis(receipt.amount)}</p>
          <p className="mt-1 text-sm text-neutral-500">
            Paid with {receipt.method}. Receipt {receipt.id}.
          </p>
          <p className="mt-4 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-sm">
            {balance === 0
              ? "You're fully paid for this semester."
              : confirmedBooking
                ? `Booking confirmed. ${formatCedis(balance)} left to pay by ${formatDate(billing.dueDate)}.`
                : `Balance left: ${formatCedis(balance)}, due ${formatDate(billing.dueDate)}.`}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => downloadReceipt(receipt)} className={btn.secondaryLg}>
              <Download aria-hidden="true" />
              Receipt
            </button>
            <button type="button" onClick={close} className={btn.primaryLg}>
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
