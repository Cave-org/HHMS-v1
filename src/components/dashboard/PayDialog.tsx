"use client";

import { useState } from "react";
import Image from "next/image";
import { CheckCircle2, CreditCard, Download, Loader2, Smartphone } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useDashboard } from "./DashboardStore";
import { billing, cedis, student, today, type PaymentMethod } from "./data";
import { btn, input, option } from "./ui";

type Stage = "form" | "confirm" | "done";

// Logos live in public/images/payments. Until a file is there, a coloured tile shows instead.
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
      <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white ring-1 ring-neutral-200">
        <Image
          src={m.logo}
          alt=""
          width={32}
          height={32}
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      </span>
    );
  }
  return (
    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${m.tint}`}>
      {m.value === "Card" ? <CreditCard size={14} /> : <Smartphone size={14} />}
    </span>
  );
}

const MIN_PART = 100;

export default function PayDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { balance, addPayment, downloadReceipt } = useDashboard();
  const [stage, setStage] = useState<Stage>("form");
  const [mode, setMode] = useState<"full" | "part">("full");
  const [partAmount, setPartAmount] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("MTN MoMo");
  const [phone, setPhone] = useState(student.phone);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receiptId, setReceiptId] = useState("");
  // Remember what was paid: after paying in full, the balance (and so `amount`) drops to 0
  const [paidAmount, setPaidAmount] = useState(0);

  const amount = mode === "full" ? balance : Number(partAmount) || 0;
  const isMomo = method !== "Card";

  function reset() {
    setStage("form");
    setMode("full");
    setPartAmount("");
    setMethod("MTN MoMo");
    setPhone(student.phone);
    setError("");
    setBusy(false);
  }

  function close() {
    onClose();
    // Reset after the dialog has closed so the content doesn't jump
    setTimeout(reset, 250);
  }

  function startPayment() {
    if (mode === "part" && (amount < MIN_PART || amount > balance)) {
      setError(`Enter an amount between ${cedis(MIN_PART)} and ${cedis(balance)}.`);
      document.getElementById("part-amount")?.focus();
      return;
    }
    if (isMomo && !/^(?:\+233|0)\d{9}$/.test(phone.replace(/[\s-]/g, ""))) {
      setError("Enter the Mobile Money number to charge, like 024 000 0000.");
      document.getElementById("momo-phone")?.focus();
      return;
    }
    setError("");
    setStage("confirm");
  }

  async function confirmPayment() {
    setBusy(true);
    // TODO: replace with the payment provider (e.g. Paystack) once the backend is ready.
    await new Promise((r) => setTimeout(r, 1400));
    const id = `PAY-${Math.floor(9000 + Math.random() * 999)}`;
    addPayment({ id, date: today, amount, method, status: "Successful" });
    setPaidAmount(amount);
    setReceiptId(id);
    setBusy(false);
    setStage("done");
  }

  if (balance === 0 && stage === "form") {
    return (
      <Modal open={open} onClose={close} title="You're all paid up">
        <p className="text-sm text-neutral-500">
          There&apos;s nothing to pay for the {billing.period.toLowerCase()}.
        </p>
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
      title={stage === "done" ? "Payment received" : "Pay hostel fees"}
      description={stage === "form" ? `${billing.period}. Balance ${cedis(balance)}.` : undefined}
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
                      setError("");
                    }}
                  />
                  <span className="block text-sm font-medium">
                    {m === "full" ? "Full balance" : "Part payment"}
                  </span>
                  <span className="mt-0.5 block text-sm text-neutral-500">
                    {m === "full" ? cedis(balance) : "Choose an amount"}
                  </span>
                </label>
              ))}
            </div>
            {mode === "part" && (
              <div className="animate-rise relative mt-2.5">
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-neutral-500">
                  GH₵
                </span>
                <label htmlFor="part-amount" className="sr-only">
                  Amount to pay
                </label>
                <input
                  id="part-amount"
                  inputMode="numeric"
                  placeholder={`${MIN_PART} to ${balance}`}
                  value={partAmount}
                  onChange={(e) => {
                    setPartAmount(e.target.value.replace(/[^\d]/g, ""));
                    setError("");
                  }}
                  className={`${input} pl-12`}
                />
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
                      setError("");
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
                  placeholder="Mobile Money number"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    setError("");
                  }}
                  className={input}
                />
              </div>
            ) : (
              <p className="mt-2.5 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-sm text-neutral-500">
                You&apos;ll enter your card details on the secure payment page.
              </p>
            )}
          </fieldset>

          {error && (
            <p role="alert" className="text-sm text-danger">
              {error}
            </p>
          )}

          <button type="button" onClick={startPayment} className={btn.primaryLg}>
            {amount > 0 ? `Pay ${cedis(amount)}` : "Pay"}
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
              ? `We've sent a ${cedis(amount)} request to ${phone}. Enter your ${method} PIN when the prompt appears.`
              : `Complete your ${cedis(amount)} card payment, then come back here.`}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setStage("form")} disabled={busy} className={btn.secondaryLg}>
              Change details
            </button>
            <button type="button" onClick={confirmPayment} disabled={busy} className={btn.primaryLg}>
              {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
              {busy ? "Checking payment" : "I've approved it"}
            </button>
          </div>
        </div>
      )}

      {stage === "done" && (
        <div className="animate-rise text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-mint text-ok">
            <CheckCircle2 size={22} aria-hidden="true" />
          </span>
          <p className="mt-4 text-3xl font-semibold tracking-[-0.04em]">{cedis(paidAmount)}</p>
          <p className="mt-1 text-sm text-neutral-500">
            Paid with {method}. Receipt {receiptId}.
          </p>
          <p className="mt-4 rounded-xl bg-neutral-50 px-3.5 py-2.5 text-sm">
            {balance === 0
              ? "You're fully paid for this semester."
              : `Balance left: ${cedis(balance)}, due ${billing.dueDate}.`}
          </p>
          <div className="mt-6 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() =>
                downloadReceipt({
                  id: receiptId,
                  date: today,
                  amount: paidAmount,
                  method,
                  status: "Successful",
                })
              }
              className={btn.secondaryLg}
            >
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
