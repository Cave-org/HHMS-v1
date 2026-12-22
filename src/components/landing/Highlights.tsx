import type { ReactNode } from "react";
import Image from "next/image";
import { BedSingle, Check, Download, Wrench } from "lucide-react";
import Photo from "./Photo";
import { unsplash } from "./unsplash";

/*
 * Three slices of the real app, shown the way they look in the dashboard:
 * same steps, names and amounts as the sample data. Each slice is cropped by
 * the bottom of its panel, like a product screenshot.
 */

/** The white app surface each slice sits on. */
const appSurface =
  "rounded-t-2xl bg-white shadow-[0_0_0_1px_rgb(23_23_23/0.06),0_24px_48px_-24px_rgb(23_23_23/0.22)]";

function Panel({
  title,
  text,
  className = "",
  stretch = false,
  children,
}: {
  title: string;
  text: string;
  className?: string;
  /** Let the slice grow to fill the panel's height instead of sitting at the bottom. */
  stretch?: boolean;
  children: ReactNode;
}) {
  return (
    <li className={`flex flex-col overflow-hidden rounded-3xl border border-line bg-mist ${className}`}>
      <div className="px-7 pt-7 sm:px-8 sm:pt-8">
        <h3 className="text-lg font-medium tracking-[-0.01em] text-ink">{title}</h3>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-muted">{text}</p>
      </div>
      {/* Decorative: a picture of the app, not something to use. */}
      <div aria-hidden="true" className={`mt-8 flex flex-1 px-5 sm:px-8 ${stretch ? "items-stretch" : "items-end"}`}>
        {children}
      </div>
    </li>
  );
}

/* ---------- Booking: step 2 of the real flow (room, bed, confirm) ---------- */

function BookingSlice() {
  const steps = ["Room", "Bed", "Confirm"];
  return (
    <div className={`${appSurface} flex w-full select-none flex-col`}>
      <div className="flex items-center gap-4 border-b border-line px-5 py-3.5 text-xs">
        {steps.map((s, i) => (
          <span key={s} className={`flex items-center gap-2 ${i <= 1 ? "text-ink" : "text-faded"}`}>
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-semibold ${
                i === 0 ? "bg-brand text-white" : i === 1 ? "border border-brand text-brand" : "border border-line"
              }`}
            >
              {i === 0 ? <Check size={11} strokeWidth={3} /> : i + 1}
            </span>
            {s}
          </span>
        ))}
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5">
        <div className="relative min-h-44 flex-1 overflow-hidden rounded-xl bg-gradient-to-br from-ice via-sky to-white sm:min-h-56">
          <Photo
            src={unsplash("photo-1648668425549-84b695d2ec2a", 900)}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <span className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 to-transparent" />
          <div className="absolute inset-x-4 bottom-3.5 flex items-end justify-between gap-3 text-white">
            <div>
              <p className="text-sm font-medium">Room A-210, Block A</p>
              <p className="text-xs text-white/80">2-in-a-room, ensuite, Wi-Fi</p>
            </div>
            <p className="text-right text-sm font-medium tabular-nums">
              GH₵ 3,800
              <span className="block text-[11px] font-normal text-white/80">per semester</span>
            </p>
          </div>
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-ink">Choose your bed</p>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-line bg-[repeating-linear-gradient(135deg,#f5f5f5_0_4px,#fff_4px_8px)] p-3">
              <BedSingle size={16} className="text-faded" />
              <p className="mt-2 text-xs font-medium text-faded">Bed 1</p>
              <p className="text-[11px] text-faded">Taken</p>
            </div>
            <div className="relative rounded-xl border border-brand bg-brand/[0.04] p-3 ring-[3px] ring-brand/15">
              <span className="absolute right-2.5 top-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
                <Check size={10} strokeWidth={3} />
              </span>
              <BedSingle size={16} className="text-brand" />
              <p className="mt-2 text-xs font-medium text-ink">Bed 2</p>
              <p className="text-[11px] text-brand">Free</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-xl bg-sky px-3.5 py-3">
          <p className="flex-1 text-[11px] leading-snug text-brand-deep">
            We hold Bed 2 for you for 3 days while you pay the GH₵ 1,000 deposit.
          </p>
          <span className="shrink-0 rounded-full bg-brand px-4 py-2 text-xs font-medium text-white">Continue</span>
        </div>
      </div>
    </div>
  );
}

/* ---------- Payments: paid in parts, with methods and receipts ---------- */

const payments = [
  { label: "Deposit", method: "MTN MoMo", logo: "/images/payments/mtn.png", amount: "GH₵ 1,000", status: "paid" },
  { label: "Part payment", method: "Telecel Cash", logo: "/images/payments/telecel.png", amount: "GH₵ 1,500", status: "paid" },
  { label: "Part payment", method: "AT Money", logo: "/images/payments/at.png", amount: "GH₵ 800", status: "waiting" },
] as const;

function PaymentsSlice() {
  return (
    <div className={`${appSurface} w-full max-w-[440px] select-none p-5`}>
      <div className="flex items-baseline justify-between">
        <p className="text-xs text-muted">Second semester fees</p>
        <p className="text-xs text-muted tabular-nums">due 15 Jan</p>
      </div>
      <p className="mt-1 text-xl font-semibold tracking-[-0.02em] tabular-nums text-ink">
        GH₵ 2,500 <span className="text-sm font-normal text-muted">of GH₵ 4,400 paid</span>
      </p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-neutral-100">
        <div className="h-full w-[57%] rounded-full bg-brand" />
      </div>

      <ul className="mt-4 divide-y divide-line border-t border-line">
        {payments.map((p) => (
          <li key={p.method} className="flex items-center gap-3 py-3">
            <Image src={p.logo} alt="" width={28} height={28} className="h-7 w-7 shrink-0 rounded-full object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-medium text-ink">{p.label}</span>
              <span className="block text-[11px] text-muted">{p.method}</span>
            </span>
            <span className="text-right">
              <span className="block text-xs font-medium tabular-nums text-ink">{p.amount}</span>
              {p.status === "paid" ? (
                <span className="inline-flex items-center gap-1 text-[11px] text-ok">
                  <Download size={10} /> Receipt
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-[11px] text-brand">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-60 motion-reduce:animate-none" />
                    <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
                  </span>
                  Approve on your phone
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Repairs: the request history students see ---------- */

const updates = [
  { text: "Request received by the hall office.", when: "10 Dec, 18:40", done: true },
  { text: "Assigned to Yaw (Plumbing).", when: "11 Dec, 10:05", done: true },
  { text: "Waiting on a new washer, due 18 Dec.", when: "Yaw, 12 Dec", done: true },
  { text: "Fixed", when: "", done: false },
];

function RepairsSlice() {
  return (
    <div className={`${appSurface} w-full max-w-[440px] select-none p-5`}>
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky text-brand">
          <Wrench size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-ink">Leaking tap in the washroom</p>
          <p className="text-xs text-muted">Plumbing, Room A-204</p>
        </div>
        <span className="shrink-0 rounded-full bg-aqua/35 px-2.5 py-0.5 text-[11px] font-medium text-ocean-ink">
          In progress
        </span>
      </div>
      <ol className="mt-5 space-y-3.5 border-l border-line pl-4">
        {updates.map((u) => (
          <li key={u.text} className="relative">
            <span
              className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full ring-4 ring-white ${
                u.done ? "bg-brand" : "border border-faded bg-white"
              }`}
            />
            <p className={`text-xs ${u.done ? "text-ink" : "text-faded"}`}>{u.text}</p>
            {u.when && <p className="text-[11px] text-muted">{u.when}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Highlights() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-28" aria-label="What you can do">
      <ul className="grid gap-4 md:grid-cols-12 md:grid-rows-[auto_auto]">
        <Panel
          title="Reserve in three steps."
          text="Pick a room and a bed, and agree to the hall rules. We hold the bed for you while you pay the deposit."
          className="md:col-span-7 md:row-span-2"
          stretch
        >
          <BookingSlice />
        </Panel>
        <Panel
          title="Pay the way you already do."
          text="MTN MoMo, Telecel Cash, AT Money or card. Pay in parts and get a receipt for each payment."
          className="md:col-span-5"
        >
          <PaymentsSlice />
        </Panel>
        <Panel
          title="Fixes you can follow."
          text="Report a problem and see who's on it, with every update in one place."
          className="md:col-span-5"
        >
          <RepairsSlice />
        </Panel>
      </ul>
    </section>
  );
}
