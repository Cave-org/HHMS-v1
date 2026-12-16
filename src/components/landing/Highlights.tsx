import { CreditCard } from "lucide-react";

function ReservePreview() {
  return (
    <div className="w-52 rounded-3xl bg-white p-4 shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)]">
      <p className="text-xs text-muted">Step 2 of 3</p>
      <div className="mt-2 flex gap-1" aria-hidden="true">
        <span className="h-1 flex-1 rounded-full bg-brand" />
        <span className="h-1 flex-1 rounded-full bg-brand" />
        <span className="h-1 flex-1 rounded-full bg-ice" />
      </div>
      <p className="mt-4 text-sm font-medium text-ink">Room A-204</p>
      <p className="text-xs text-muted">Move in on 14 September</p>
      <span className="mt-4 block rounded-full bg-brand py-2 text-center text-xs font-medium text-white">
        Continue
      </span>
    </div>
  );
}

function PayPreview() {
  return (
    <div className="w-56 rounded-3xl bg-white p-2 shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)]">
      <div className="flex items-center gap-3 rounded-2xl border-2 border-brand px-3 py-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ffcc00] text-xs font-bold text-ink">
          M
        </span>
        <span>
          <span className="block text-sm font-medium text-ink">MTN MoMo</span>
          <span className="block text-xs text-muted">024 000 0000</span>
        </span>
      </div>
      <div className="mt-1 flex items-center gap-3 px-3 py-2.5">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-sky text-brand">
          <CreditCard size={14} aria-hidden="true" />
        </span>
        <span className="text-sm text-ink">Card</span>
      </div>
    </div>
  );
}

function RepairPreview() {
  const steps = [
    { label: "Received", done: true },
    { label: "Assigned to Yaw", done: true },
    { label: "Fixed", done: false },
  ];
  return (
    <div className="w-52 rounded-3xl bg-white p-4 shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)]">
      <p className="text-sm font-medium text-ink">Leaking tap</p>
      <p className="text-xs text-muted">Room A-204</p>
      <ol className="mt-3 space-y-2">
        {steps.map((s) => (
          <li key={s.label} className="flex items-center gap-2 text-xs">
            <span
              className={`h-2 w-2 rounded-full ${
                s.done ? "bg-brand" : "border border-faded bg-white"
              }`}
              aria-hidden="true"
            />
            <span className={s.done ? "text-ink" : "text-faded"}>{s.label}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

const items = [
  {
    title: "Reserve in three steps.",
    text: "Pick a room, confirm your move-in date and you're done.",
    bg: "bg-ice",
    preview: <ReservePreview />,
  },
  {
    title: "Pay the way you already do.",
    text: "Mobile Money or card, with an instant receipt.",
    bg: "bg-sky",
    preview: <PayPreview />,
  },
  {
    title: "Fixes you can follow.",
    text: "Report an issue and watch it get resolved.",
    bg: "bg-cornflower",
    preview: <RepairPreview />,
  },
];

export default function Highlights() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 sm:pb-28">
      <ul className="grid gap-6 md:grid-cols-3 md:gap-4">
        {items.map((it) => (
          <li key={it.title}>
            <div
              className={`flex aspect-[6/5] items-center justify-center rounded-[28px] transition-transform duration-500 ease-out hover:-translate-y-1 ${it.bg}`}
            >
              {it.preview}
            </div>
            <h3 className="mt-5 text-lg font-medium text-ink">{it.title}</h3>
            <p className="mt-1 text-sm text-muted">{it.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
