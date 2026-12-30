"use client";

import { useState } from "react";
import { Loader2, Megaphone, Trash2 } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import Field from "@/components/dashboard/Field";
import { PanelHeader } from "@/components/dashboard/PageHeader";
import { btn, input, panel, tag } from "@/components/dashboard/ui";
import { errorMessage } from "@/lib/api";
import type { AdminNotice } from "@/lib/domain/admin";
import type { NoticeTag } from "@/lib/domain/types";
import { formatDate } from "@/lib/format";
import { fieldErrors } from "@/lib/validation/common";
import { NOTICE_TAGS, noticeSchema } from "@/lib/validation/schemas";
import { useAdmin } from "./AdminStore";
import ConfirmDialog from "./ConfirmDialog";
import { TableSkeleton } from "./Skeletons";

type Errors = { title?: string; body?: string; tag?: string; eventDate?: string; form?: string };

function Compose() {
  const { createNotice } = useAdmin();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState<NoticeTag>("Office");
  const [eventDate, setEventDate] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  async function post() {
    const result = noticeSchema.safeParse({ title, body, tag: category, eventDate: eventDate || undefined });
    if (!result.success) {
      const e = fieldErrors(result.error);
      setErrors(e);
      document.getElementById(e.title ? "notice-title" : "notice-body")?.focus();
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await createNotice(result.data);
      setTitle("");
      setBody("");
      setEventDate("");
    } catch (err) {
      setErrors({ form: errorMessage(err) });
    }
    setBusy(false);
  }

  return (
    <section className={`${panel} p-6`} aria-labelledby="compose-title">
      <PanelHeader id="compose-title" title="Post a notice" subtitle="Every student sees it on their dashboard, marked as new." />
      <div className="mt-5 space-y-4">
        <Field
          id="notice-title"
          label="Title"
          placeholder="e.g. Water off in Block A on Friday"
          value={title}
          maxLength={80}
          autoComplete="off"
          error={errors.title}
          onChange={(e) => {
            setTitle(e.target.value);
            setErrors((x) => ({ ...x, title: undefined }));
          }}
        />
        <div>
          <label htmlFor="notice-body" className="mb-2 block text-sm font-medium">
            Message
          </label>
          <textarea
            id="notice-body"
            rows={4}
            maxLength={1000}
            value={body}
            onChange={(e) => {
              setBody(e.target.value);
              setErrors((x) => ({ ...x, body: undefined }));
            }}
            placeholder="What's happening, when, and what students should do."
            aria-invalid={Boolean(errors.body)}
            aria-describedby={errors.body ? "notice-body-error" : undefined}
            className={`${input} h-auto resize-none py-2.5 ${errors.body ? "border-danger focus:border-danger focus:ring-danger/15" : ""}`}
          />
          {errors.body && (
            <p id="notice-body-error" className="mt-1.5 text-xs text-danger">
              {errors.body}
            </p>
          )}
        </div>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Category</legend>
          <div className="flex flex-wrap gap-1.5">
            {NOTICE_TAGS.map((t) => (
              <label
                key={t}
                className={`inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ocean/30 ${
                  category === t ? "border-ocean bg-ocean text-white" : "border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                }`}
              >
                <input type="radio" name="notice-tag" className="sr-only" checked={category === t} onChange={() => setCategory(t)} />
                {t}
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="notice-date" className="mb-2 block text-sm font-medium">
            Happens on <span className="font-normal text-neutral-400">(optional)</span>
          </label>
          <input
            id="notice-date"
            type="date"
            value={eventDate}
            onChange={(e) => {
              setEventDate(e.target.value);
              setErrors((x) => ({ ...x, eventDate: undefined }));
            }}
            aria-describedby="notice-date-hint"
            className={`${input} sm:max-w-[220px]`}
          />
          <p id="notice-date-hint" className={`mt-1.5 text-xs ${errors.eventDate ? "text-danger" : "text-neutral-500"}`}>
            {errors.eventDate ?? "Add a date if it's about a day, like water off or a drill. It shows on the calendar."}
          </p>
        </div>
        {errors.form && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
            {errors.form}
          </p>
        )}
        <div className="flex justify-end">
          <button type="button" onClick={post} disabled={busy} className={btn.primary}>
            {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <Megaphone aria-hidden="true" />}
            Post notice
          </button>
        </div>
      </div>
    </section>
  );
}

export default function NoticesAdminView() {
  const { data, deleteNotice } = useAdmin();
  const [removing, setRemoving] = useState<AdminNotice | null>(null);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_400px]">
      <section className={panel} aria-labelledby="posted-title">
        <div className="p-6 pb-2">
          <PanelHeader id="posted-title" title="Posted" subtitle="Newest first. Read counts update as students open them." />
        </div>
        {!data ? (
          <div className="p-2">
            <TableSkeleton rows={4} filters={false} />
          </div>
        ) : data.notices.length === 0 ? (
          <EmptyState plain icon={Megaphone} title="No notices yet" text="Post one to reach every student at once." />
        ) : (
          <ul className="divide-y divide-neutral-100 pb-2">
            {data.notices.map((n) => {
              const total = data.students.length;
              return (
                <li key={n.id} className="flex gap-4 px-6 py-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-medium">{n.title}</h3>
                      <span className={tag}>{n.tag}</span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-neutral-600">{n.body}</p>
                    <p className="mt-2 text-xs text-neutral-500">
                      {n.eventDate ? `Happens ${formatDate(n.eventDate)}. ` : ""}Posted {formatDate(n.date)}, read by {n.readCount} of {total} students
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRemoving(n)}
                    aria-label={`Remove notice: ${n.title}`}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-neutral-400 transition-colors hover:bg-red-50 hover:text-danger"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* On phones the form comes first, so posting doesn't mean scrolling past every old notice. */}
      <div className="order-first lg:sticky lg:top-24 lg:order-none">
        <Compose />
      </div>

      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        title="Remove this notice?"
        description={removing ? `"${removing.title}" disappears from every student's dashboard.` : ""}
        confirmLabel="Remove notice"
        danger
        onConfirm={() => (removing ? deleteNotice(removing.id) : Promise.resolve())}
      />
    </div>
  );
}
