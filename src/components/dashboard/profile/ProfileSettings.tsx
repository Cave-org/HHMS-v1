"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { FileUp, Loader2 } from "lucide-react";
import { errorMessage } from "@/lib/api";
import type { DocumentStatus, Student } from "@/lib/domain/types";
import { initials } from "@/lib/format";
import { fieldErrors, type FieldErrors } from "@/lib/validation/common";
import {
  changePasswordSchema,
  contactDetailsSchema,
  emergencyContactSchema,
  type ChangePasswordInput,
  type ContactDetailsInput,
  type EmergencyContactInput,
} from "@/lib/validation/schemas";
import { DOCUMENT_UPLOAD, checkUpload } from "@/lib/validation/upload";
import { useDashboard } from "../DashboardStore";
import Field from "../Field";
import { PanelHeader } from "../PageHeader";
import { RequestsSkeleton } from "../Skeletons";
import { btn, panel } from "../ui";

export default function ProfileSettings() {
  const { data } = useDashboard();
  if (!data) {
    return (
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <RequestsSkeleton rows={2} />
        <RequestsSkeleton rows={3} />
      </div>
    );
  }
  const { student } = data;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <div className="space-y-6">
        <AccountSummary student={student} />
        <StudentIdDocument student={student} />
        <Notifications student={student} />
      </div>
      <div className="space-y-6">
        <ContactDetails student={student} />
        <EmergencyContact student={student} />
        <ChangePassword />
      </div>
    </div>
  );
}

/* ---------- Read-only account summary ---------- */

const statusLabel: Record<Student["status"], { text: string; cls: string }> = {
  approved: { text: "Approved", cls: "bg-mint text-emerald-800" },
  pending_review: { text: "Waiting for approval", cls: "bg-aqua/35 text-ocean-ink" },
  action_required: { text: "Action needed", cls: "bg-amber-100 text-amber-800" },
};

function AccountSummary({ student }: { student: Student }) {
  const status = statusLabel[student.status];
  const rows: [string, string][] = [
    ["Student ID", student.studentId],
    ["Programme", student.programme],
    ["Level", student.level],
    ["School", student.school],
  ];
  return (
    <section aria-labelledby="account-title" className={`${panel} p-6`}>
      <div className="flex items-center gap-4">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-aqua/50 text-base font-semibold text-ocean-ink">
          {initials(student.fullName)}
        </span>
        <div className="min-w-0">
          <h2 id="account-title" className="truncate text-lg font-semibold tracking-[-0.02em]">
            {student.fullName}
          </h2>
          <span className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${status.cls}`}>{status.text}</span>
        </div>
      </div>
      <dl className="mt-6 space-y-3.5">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 text-sm">
            <dt className="text-neutral-500">{label}</dt>
            <dd className="text-right font-medium">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-6 text-xs text-neutral-500">To change these details, contact the hall office.</p>
    </section>
  );
}

/* ---------- Generic form panel ---------- */

function FormPanel({
  id,
  title,
  subtitle,
  onSubmit,
  busy,
  error,
  submitLabel,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  onSubmit: (e: FormEvent) => void;
  busy: boolean;
  error?: string;
  submitLabel: string;
  children: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className={`${panel} p-6`}>
      <PanelHeader id={id} title={title} subtitle={subtitle} />
      <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
        {children}
        {error && (
          <p role="alert" className="rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-danger">
            {error}
          </p>
        )}
        <div className="flex justify-end pt-1">
          <button type="submit" disabled={busy} className={btn.primary}>
            {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
            {busy ? "Saving" : submitLabel}
          </button>
        </div>
      </form>
    </section>
  );
}

/* ---------- Contact details ---------- */

function ContactDetails({ student }: { student: Student }) {
  const { saveContactDetails, notify } = useDashboard();
  const [values, setValues] = useState<ContactDetailsInput>({ email: student.email, phone: student.phone });
  const [errors, setErrors] = useState<FieldErrors<ContactDetailsInput> & { form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = contactDetailsSchema.safeParse(values);
    if (!result.success) return setErrors(fieldErrors(result.error));
    setBusy(true);
    setErrors({});
    try {
      await saveContactDetails(result.data);
      notify("Contact details saved");
    } catch (err) {
      setErrors({ form: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormPanel id="contact-title" title="Contact details" subtitle="We use these for payment receipts and hall alerts." onSubmit={submit} busy={busy} error={errors.form} submitLabel="Save details">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="contact-email" label="Email" type="email" autoComplete="email" value={values.email} error={errors.email} onChange={(e) => setValues({ ...values, email: e.target.value })} />
        <Field id="contact-phone" label="Phone" type="tel" autoComplete="tel" value={values.phone} error={errors.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} />
      </div>
    </FormPanel>
  );
}

/* ---------- Emergency contact ---------- */

function EmergencyContact({ student }: { student: Student }) {
  const { saveEmergencyContact, notify } = useDashboard();
  const [values, setValues] = useState<EmergencyContactInput>(
    student.emergencyContact ?? { name: "", relationship: "", phone: "" },
  );
  const [errors, setErrors] = useState<FieldErrors<EmergencyContactInput> & { form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = emergencyContactSchema.safeParse(values);
    if (!result.success) return setErrors(fieldErrors(result.error));
    setBusy(true);
    setErrors({});
    try {
      await saveEmergencyContact(result.data);
      notify("Emergency contact saved");
    } catch (err) {
      setErrors({ form: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormPanel id="emergency-title" title="Emergency contact" subtitle="Who the hall office calls if something happens to you." onSubmit={submit} busy={busy} error={errors.form} submitLabel="Save contact">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="emergency-name" label="Full name" autoComplete="off" value={values.name} error={errors.name} onChange={(e) => setValues({ ...values, name: e.target.value })} />
        <Field id="emergency-relationship" label="Relationship" placeholder="e.g. Mother" autoComplete="off" value={values.relationship} error={errors.relationship} onChange={(e) => setValues({ ...values, relationship: e.target.value })} />
        <Field id="emergency-phone" label="Phone" type="tel" autoComplete="off" value={values.phone} error={errors.phone} onChange={(e) => setValues({ ...values, phone: e.target.value })} className="sm:col-span-2" />
      </div>
    </FormPanel>
  );
}

/* ---------- Change password ---------- */

const emptyPasswords: ChangePasswordInput = { current: "", password: "", confirm: "" };

function ChangePassword() {
  const { changePassword, notify } = useDashboard();
  const [values, setValues] = useState<ChangePasswordInput>(emptyPasswords);
  const [errors, setErrors] = useState<FieldErrors<ChangePasswordInput> & { form?: string }>({});
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const result = changePasswordSchema.safeParse(values);
    if (!result.success) return setErrors(fieldErrors(result.error));
    setBusy(true);
    setErrors({});
    try {
      await changePassword(result.data);
      setValues(emptyPasswords); // never keep passwords around after use
      notify("Password changed");
    } catch (err) {
      setErrors({ form: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <FormPanel id="password-title" title="Change password" subtitle="At least 8 characters, with a letter and a number." onSubmit={submit} busy={busy} error={errors.form} submitLabel="Change password">
      <Field id="current-password" label="Current password" type="password" autoComplete="current-password" value={values.current} error={errors.current} onChange={(e) => setValues({ ...values, current: e.target.value })} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="new-password" label="New password" type="password" autoComplete="new-password" value={values.password} error={errors.password} onChange={(e) => setValues({ ...values, password: e.target.value })} />
        <Field id="confirm-new-password" label="Type it again" type="password" autoComplete="new-password" value={values.confirm} error={errors.confirm} onChange={(e) => setValues({ ...values, confirm: e.target.value })} />
      </div>
    </FormPanel>
  );
}

/* ---------- Student ID document ---------- */

const documentLabel: Record<DocumentStatus, { text: string; cls: string }> = {
  verified: { text: "Verified", cls: "bg-mint text-emerald-800" },
  in_review: { text: "Being checked", cls: "bg-aqua/35 text-ocean-ink" },
  rejected: { text: "Needs a new upload", cls: "bg-amber-100 text-amber-800" },
  missing: { text: "Not uploaded", cls: "bg-neutral-100 text-neutral-600" },
};

function StudentIdDocument({ student }: { student: Student }) {
  const { uploadStudentId, notify } = useDashboard();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const status = documentLabel[student.studentIdDocument];
  const canUpload = student.studentIdDocument !== "verified" && student.studentIdDocument !== "in_review";

  async function upload(file: File | undefined) {
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;
    const problem = checkUpload(file, DOCUMENT_UPLOAD);
    if (problem) return setError(problem);
    setError("");
    setBusy(true);
    try {
      await uploadStudentId(file);
      notify("Student ID uploaded. The hall office will check it.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="documents" aria-labelledby="documents-title" className={`${panel} scroll-mt-24 p-6`}>
      <PanelHeader id="documents-title" title="Student ID" subtitle="Proves you're a student so you can book." />
      <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-neutral-200 p-4">
        <span className="text-sm font-medium">Status</span>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${status.cls}`}>{status.text}</span>
      </div>
      {student.status === "action_required" && student.statusNote && (
        <p className="mt-4 rounded-xl bg-amber-50 px-3.5 py-2.5 text-sm text-amber-900">{student.statusNote}</p>
      )}
      {canUpload && (
        <div className="mt-4">
          <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} className={btn.primary}>
            {busy ? <Loader2 className="animate-spin" aria-hidden="true" /> : <FileUp aria-hidden="true" />}
            {busy ? "Uploading" : "Upload student ID"}
          </button>
          <p className="mt-2 text-xs text-neutral-500">JPG, PNG or PDF, up to 8 MB. Make sure every word is readable.</p>
          <input
            ref={fileRef}
            type="file"
            accept={DOCUMENT_UPLOAD.types.join(",")}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            onChange={(e) => upload(e.target.files?.[0])}
          />
        </div>
      )}
      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
    </section>
  );
}

/* ---------- Notifications ---------- */

function Notifications({ student }: { student: Student }) {
  const { saveNotifications, notify } = useDashboard();
  const [busy, setBusy] = useState<"email" | "sms" | null>(null);

  async function toggle(key: "email" | "sms") {
    setBusy(key);
    try {
      await saveNotifications({ ...student.notifications, [key]: !student.notifications[key] });
    } catch (err) {
      notify(errorMessage(err), "error");
    } finally {
      setBusy(null);
    }
  }

  const options: { key: "email" | "sms"; label: string; text: string }[] = [
    { key: "email", label: "Email", text: "Receipts, approvals and hall notices." },
    { key: "sms", label: "Text messages", text: "Urgent notices and payment reminders." },
  ];

  return (
    <section aria-labelledby="notifications-title" className={`${panel} p-6`}>
      <PanelHeader id="notifications-title" title="Notifications" subtitle="How we keep you updated." />
      <ul className="mt-5 space-y-4">
        {options.map((o) => {
          const on = student.notifications[o.key];
          return (
            <li key={o.key}>
              <label className="flex cursor-pointer items-start justify-between gap-4">
                <span>
                  <span className="block text-sm font-medium">{o.label}</span>
                  <span className="mt-0.5 block text-xs text-neutral-500">{o.text}</span>
                </span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={on}
                  disabled={busy !== null}
                  onChange={() => toggle(o.key)}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`relative mt-0.5 h-5 w-9 shrink-0 rounded-full transition-colors peer-focus-visible:ring-[3px] peer-focus-visible:ring-ocean/30 peer-disabled:opacity-60 ${on ? "bg-ocean" : "bg-neutral-200"}`}
                >
                  <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${on ? "translate-x-[18px]" : "translate-x-0.5"}`} />
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
