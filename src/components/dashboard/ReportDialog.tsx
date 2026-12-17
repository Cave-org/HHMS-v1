"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, X } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { errorMessage } from "@/lib/api";
import { REQUEST_CATEGORIES, type RequestCategory } from "@/lib/domain/types";
import { fieldErrors } from "@/lib/validation/common";
import { reportRequestSchema } from "@/lib/validation/schemas";
import { PHOTO_UPLOAD, checkUpload } from "@/lib/validation/upload";
import { useDashboard } from "./DashboardStore";
import { btn, input } from "./ui";

type Errors = { category?: string; title?: string; details?: string; photo?: string; form?: string };

export default function ReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { data, reportProblem, notify } = useDashboard();
  const [category, setCategory] = useState<RequestCategory | "">("");
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [urgent, setUrgent] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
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
    if (busy) return;
    onClose();
    setTimeout(reset, 250);
  }

  function pickPhoto(file: File | null) {
    if (!file) return;
    const problem = checkUpload(file, PHOTO_UPLOAD);
    if (problem) {
      setErrors((e) => ({ ...e, photo: problem }));
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    setErrors((e) => ({ ...e, photo: undefined }));
    setPhoto(file);
  }

  async function submit() {
    const result = reportRequestSchema.safeParse({
      category: category || undefined,
      title,
      details: details.trim() ? details : undefined,
      urgent,
    });
    if (!result.success) {
      const e = fieldErrors(result.error);
      setErrors(e);
      document.getElementById(e.category ? `category-${REQUEST_CATEGORIES[0]}` : e.title ? "report-title" : "report-details")?.focus();
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      const request = await reportProblem(result.data, photo);
      onClose();
      setTimeout(reset, 250);
      notify(`Request ${request.id} sent to the hall office`);
    } catch (err) {
      setErrors({ form: errorMessage(err) });
      setBusy(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={close}
      title="Report a problem"
      description={
        data?.room
          ? `For room ${data.room.roomId}. The hall office will assign it to someone.`
          : "The hall office will assign it to someone."
      }
    >
      <div className="space-y-5">
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Category</legend>
          <div className="flex flex-wrap gap-1.5">
            {REQUEST_CATEGORIES.map((c) => (
              <label
                key={c}
                className={`inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ocean/30 ${
                  category === c
                    ? "border-ocean bg-ocean text-white"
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
            autoComplete="off"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? "title-error" : undefined}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrors((er) => ({ ...er, title: undefined }));
            }}
            className={`${input} ${errors.title ? "border-danger focus:border-danger focus:ring-danger/15" : ""}`}
          />
          {errors.title && (
            <p id="title-error" className="mt-1.5 text-xs text-danger">
              {errors.title}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="report-details" className="mb-2 block text-sm font-medium">
            Details <span className="font-normal text-neutral-400">(optional)</span>
          </label>
          <textarea
            id="report-details"
            rows={3}
            maxLength={1000}
            placeholder="Where it is, and when it started"
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            className={`${input} h-auto resize-none py-2.5`}
          />
          {errors.details && <p className="mt-1.5 text-xs text-danger">{errors.details}</p>}
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3">
            {photo ? (
              <span className="inline-flex h-9 items-center gap-2 rounded-full bg-neutral-100 pl-3.5 pr-1 text-sm font-medium">
                <Camera size={14} aria-hidden="true" />
                <span className="max-w-[160px] truncate">{photo.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setPhoto(null);
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                  aria-label="Remove photo"
                  className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-white"
                >
                  <X size={12} />
                </button>
              </span>
            ) : (
              <button type="button" onClick={() => fileRef.current?.click()} className={`${btn.secondary} h-9 px-3.5`}>
                <Camera aria-hidden="true" />
                Add a photo
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept={PHOTO_UPLOAD.types.join(",")}
              className="sr-only"
              tabIndex={-1}
              aria-hidden="true"
              onChange={(e) => pickPhoto(e.target.files?.[0] ?? null)}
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
                className={`relative h-5 w-9 rounded-full transition-colors peer-focus-visible:ring-[3px] peer-focus-visible:ring-ocean/30 ${
                  urgent ? "bg-ocean" : "bg-neutral-200"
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
          {errors.photo && <p className="mt-1.5 text-xs text-danger">{errors.photo}</p>}
        </div>

        {errors.form && (
          <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-danger">
            {errors.form}
          </p>
        )}

        <button type="button" onClick={submit} disabled={busy} className={`${btn.primaryLg} mt-1`}>
          {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
          {busy ? "Sending request" : "Send request"}
        </button>
      </div>
    </Modal>
  );
}
