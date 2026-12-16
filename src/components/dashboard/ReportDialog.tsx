"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { useDashboard } from "./DashboardStore";
import { room, today } from "./data";
import { btn, input } from "./ui";

const categories = ["Plumbing", "Electrical", "Furniture", "Cleaning", "Internet", "Other"];

export default function ReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addRequest, notify } = useDashboard();
  const [category, setCategory] = useState("");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<{ category?: string; title?: string }>({});
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function reset() {
    setCategory("");
    setTitle("");
    setDetails("");
    setUrgent(false);
    setPhoto(null);
    setErrors({});
    setBusy(false);
  }

  function close() {
    onClose();
    setTimeout(reset, 250);
  }

  async function submit() {
    const e: typeof errors = {};
    if (!category) e.category = "Choose what kind of problem it is.";
    if (title.trim().length < 4) e.title = "Describe the problem in a few words.";
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(e.category ? "category-Plumbing" : "report-title")?.focus();
      return;
    }
    setBusy(true);
    // TODO: send to the backend once it's ready.
    await new Promise((r) => setTimeout(r, 900));
    const id = `REQ-${Math.floor(111 + Math.random() * 800)}`;
    addRequest({ id, title: title.trim(), category, date: today, status: "open", urgent });
    close();
    notify(`Request ${id} sent to the hostel office`);
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Report a problem"
      description={`For Room ${room.id}. The hostel office will assign it to someone.`}
    >
      <div className="space-y-4">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Category</legend>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <label
                key={c}
                className={`inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-sm font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-neutral-400/40 ${
                  category === c
                    ? "border-neutral-950 bg-neutral-950 text-neutral-50"
                    : "border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <input
                  id={`category-${c}`}
                  type="radio"
                  name="category"
                  className="sr-only"
                  checked={category === c}
                  onChange={() => {
                    setCategory(c);
                    setErrors((er) => ({ ...er, category: undefined }));
                  }}
                />
                {c}
              </label>
            ))}
          </div>
          {errors.category && <p className="mt-1.5 text-xs text-danger">{errors.category}</p>}
        </fieldset>

        <div>
          <label htmlFor="report-title" className="mb-2 block text-sm font-medium">
            What&apos;s wrong?
          </label>
          <input
            id="report-title"
            placeholder="e.g. Leaking tap in the washroom"
            value={title}
            maxLength={80}
            aria-invalid={!!errors.title}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrors((er) => ({ ...er, title: undefined }));
            }}
            className={`${input} ${errors.title ? "border-danger focus:border-danger focus:ring-danger/15" : ""}`}
          />
          {errors.title && <p className="mt-1.5 text-xs text-danger">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="report-details" className="mb-2 block text-sm font-medium">
            Details <span className="font-normal text-neutral-400">(optional)</span>
          </label>
          <textarea
            id="report-details"
            rows={3}
            placeholder="Where it is, and when it started"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className={`${input} h-auto resize-none py-2.5`}
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {photo ? (
            <span className="inline-flex h-8 items-center gap-2 rounded-full bg-neutral-100 pl-3 pr-1 text-sm font-medium">
              <Camera size={14} aria-hidden="true" />
              <span className="max-w-[150px] truncate">{photo.name}</span>
              <button
                type="button"
                onClick={() => {
                  setPhoto(null);
                  if (fileRef.current) fileRef.current.value = "";
                }}
                aria-label="Remove photo"
                className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-white"
              >
                <X size={12} />
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => fileRef.current?.click()} className={`${btn.secondary} h-8 px-3`}>
              <Camera aria-hidden="true" />
              Add a photo
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => setPhoto(e.target.files?.[0] ?? null)}
          />

          <label className="ml-auto flex cursor-pointer items-center gap-2.5 text-sm font-medium">
            Urgent
            <input
              type="checkbox"
              role="switch"
              checked={urgent}
              onChange={(e) => setUrgent(e.target.checked)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`relative h-5 w-9 rounded-full transition-colors peer-focus-visible:ring-[3px] peer-focus-visible:ring-neutral-400/40 ${
                urgent ? "bg-neutral-950" : "bg-neutral-200"
              }`}
            >
              <span
                className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                  urgent ? "translate-x-[18px]" : "translate-x-0.5"
                }`}
              />
            </span>
          </label>
        </div>

        <button type="button" onClick={submit} disabled={busy} className={`${btn.primaryLg} mt-1`}>
          {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
          {busy ? "Sending request" : "Send request"}
        </button>
      </div>
    </Modal>
  );
}
