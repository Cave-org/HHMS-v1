"use client";

import { useRef, useState, type DragEvent, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BedDouble,
  BookOpen,
  Check,
  Clock,
  FileText,
  GraduationCap,
  Loader2,
  Mail,
  Pencil,
  ShieldCheck,
  Upload,
  UserX,
  X,
} from "lucide-react";
import { ChoiceCards, FieldError, PasswordField, SelectField, TextField } from "@/components/forms/fields";
import BackHomeLink from "@/components/nav/BackHomeLink";
import type { ZodType } from "zod";
import { authApi, errorMessage } from "@/lib/api";
import { email as emailRule, ghanaPhone, newPassword } from "@/lib/validation/common";
import { SIGNUP_LEVELS, registerSchema } from "@/lib/validation/schemas";
import { DOCUMENT_UPLOAD, checkUpload } from "@/lib/validation/upload";

/* ---------- Data ---------- */

type StudentStatus = "current" | "admitted" | "not-student";

type FormData = {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  status: StudentStatus | "";
  institution: string;
  otherInstitution: string;
  studentId: string;
  programme: string;
  level: string;
  completionYear: string;
  document: File | null;
  confirm: boolean;
};

type Errors = Partial<Record<keyof FormData, string>>;

const emptyForm: FormData = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  status: "",
  institution: "",
  otherInstitution: "",
  studentId: "",
  programme: "",
  level: "",
  completionYear: "",
  document: null,
  confirm: false,
};

const steps = ["Your account", "Education", "Verification", "Review"] as const;

const institutions = [
  "University of Ghana",
  "University of Professional Studies, Accra (UPSA)",
  "Ghana Institute of Management and Public Administration (GIMPA)",
  "Accra Technical University",
  "Ghana Communication Technology University (GCTU)",
  "Central University",
  "Ashesi University",
  "Academic City University",
  "Wisconsin International University College",
  "Methodist University Ghana",
  "Pentecost University",
].map((i) => ({ value: i, label: i }));

const levels = SIGNUP_LEVELS.map((l) => ({ value: l, label: l }));

const years = Array.from({ length: 7 }, (_, i) => String(2026 + i)).map((y) => ({
  value: y,
  label: y,
}));

const MAX_FILE_MB = Math.round(DOCUMENT_UPLOAD.maxBytes / (1024 * 1024));

/** First error message from a shared rule, or undefined if the value passes. */
function ruleError(rule: ZodType, value: string): string | undefined {
  const result = rule.safeParse(value);
  return result.success ? undefined : result.error.issues[0]?.message;
}

/* ---------- Validation ---------- */

function validate(step: number, f: FormData): Errors {
  const e: Errors = {};
  if (step === 0) {
    if (f.fullName.trim().split(/\s+/).length < 2) e.fullName = "Enter your first and last name.";
    // Same rules as everywhere else in the app (src/lib/validation).
    const emailError = ruleError(emailRule, f.email);
    if (emailError) e.email = emailError;
    const phoneError = ruleError(ghanaPhone, f.phone);
    if (phoneError) e.phone = phoneError;
    const passwordError = ruleError(newPassword, f.password);
    if (passwordError) e.password = passwordError;
  }
  if (step === 1) {
    if (!f.status) e.status = "Choose the option that describes you.";
    else if (f.status === "not-student")
      e.status = "Harmony rooms are only for students. See the note below.";
    else {
      if (!f.institution) e.institution = "Choose your university or college.";
      if (f.institution === "Other" && !f.otherInstitution.trim())
        e.otherInstitution = "Enter the name of your school.";
      if (f.studentId.trim().length < 5)
        e.studentId =
          f.status === "admitted"
            ? "Enter the reference number on your admission letter."
            : "Enter your student ID.";
      if (!f.programme.trim()) e.programme = "Enter your programme.";
      if (!f.level) e.level = "Choose your level.";
      if (!f.completionYear) e.completionYear = "Choose your expected completion year.";
    }
  }
  if (step === 2) {
    if (!f.document)
      e.document =
        f.status === "admitted"
          ? "Upload your admission letter."
          : "Upload your student ID card.";
    if (!f.confirm) e.confirm = "Confirm that your details are correct.";
  }
  return e;
}

function formatSize(bytes: number) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/* ---------- Progress bar ---------- */

function Progress({ step }: { step: number }) {
  const pct = ((step + 1) / steps.length) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <p className="font-medium text-ink">{steps[step]}</p>
        <p className="text-muted">
          Step {step + 1} of {steps.length}
        </p>
      </div>
      <div
        className="relative mt-3 h-2 overflow-hidden rounded-full bg-sky"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={steps.length}
        aria-valuenow={step + 1}
        aria-valuetext={`Step ${step + 1} of ${steps.length}: ${steps[step]}`}
      >
        <div
          className="relative h-full overflow-hidden rounded-full bg-brand transition-[width] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
          style={{ width: `${pct}%` }}
        >
          {/* Soft moving sheen */}
          <span className="absolute inset-y-0 -left-1/2 w-1/2 animate-[sheen_2.4s_ease-in-out_infinite] bg-linear-to-r from-transparent via-white/40 to-transparent" />
        </div>
      </div>
      <ol className="mt-3 hidden grid-cols-4 gap-2 sm:grid" aria-hidden="true">
        {steps.map((s, i) => (
          <li
            key={s}
            className={`flex items-center gap-1.5 text-xs transition-colors duration-300 ${
              i < step ? "text-brand" : i === step ? "font-medium text-ink" : "text-faded"
            }`}
          >
            <span
              className={`flex h-4 w-4 items-center justify-center rounded-full transition-colors duration-300 ${
                i < step ? "bg-brand text-white" : i === step ? "bg-brand/15" : "bg-line"
              }`}
            >
              {i < step && <Check size={10} strokeWidth={3} />}
            </span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}

/* ---------- Review row ---------- */

function ReviewSection({
  title,
  onEdit,
  rows,
}: {
  title: string;
  onEdit: () => void;
  rows: [string, string][];
}) {
  return (
    <section className="rounded-3xl border border-line p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-[15px] font-medium text-ink">{title}</h3>
        <button
          type="button"
          onClick={onEdit}
          className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-sky"
        >
          <Pencil size={14} aria-hidden="true" />
          Edit
          <span className="sr-only">{title}</span>
        </button>
      </div>
      <dl className="mt-3 space-y-2">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-4 text-sm">
            <dt className="shrink-0 text-muted">{k}</dt>
            <dd className="min-w-0 truncate text-right text-ink">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ---------- Main flow ---------- */

export default function SignupFlow() {
  const params = useSearchParams();
  const room = params.get("room");

  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Errors>({});
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  function set<K extends keyof FormData>(key: K, value: FormData[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function goTo(next: number) {
    setErrors({});
    setStep(next);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function focusFirstError(e: Errors) {
    const first = Object.keys(e)[0];
    if (!first) return;
    requestAnimationFrame(() => {
      const el =
        document.getElementById(first) ??
        document.querySelector<HTMLElement>(`[name="${first}"]`);
      el?.focus();
    });
  }

  function next(ev: FormEvent) {
    ev.preventDefault();
    const e = validate(step, form);
    setErrors(e);
    if (Object.keys(e).length > 0) {
      focusFirstError(e);
      return;
    }
    goTo(step + 1);
  }

  async function submit() {
    setSubmitError("");
    // Check the whole application with the same rules the server uses.
    const result = registerSchema.safeParse({
      ...form,
      institution: form.institution === "Other" ? form.otherInstitution : form.institution,
    });
    if (!result.success || !form.document) {
      setSubmitError(
        result.success ? "Upload your document before sending." : (result.error.issues[0]?.message ?? "Check your details."),
      );
      return;
    }
    setSubmitting(true);
    try {
      const { reference: ref } = await authApi().register(result.data, form.document);
      setReference(ref);
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      setSubmitError(errorMessage(err));
    }
    setSubmitting(false);
  }

  function acceptFile(file: File | undefined) {
    if (!file) return;
    const problem = checkUpload(file, DOCUMENT_UPLOAD);
    if (problem) {
      setErrors((e) => ({ ...e, document: problem }));
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(file.type.startsWith("image/") ? URL.createObjectURL(file) : null);
    set("document", file);
  }

  function removeFile() {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    set("document", null);
    if (fileInput.current) fileInput.current.value = "";
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files[0]);
  }

  const isAdmitted = form.status === "admitted";
  const institutionName =
    form.institution === "Other" ? form.otherInstitution.trim() : form.institution;

  /* ----- Success screen ----- */
  if (reference) {
    const timeline = [
      { icon: Check, title: "Application sent", text: "We've received your details and document.", done: true },
      { icon: ShieldCheck, title: "Hostel office review", text: "They check that you're enrolled or admitted.", done: false },
      { icon: Mail, title: "You hear back", text: `We'll email ${form.email} and text ${form.phone} with the result.`, done: false },
      { icon: BedDouble, title: "Book your room", text: "Once approved, log in and reserve a room.", done: false },
    ];
    return (
      <div ref={topRef} className="animate-rise scroll-mt-24">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ok/15 text-ok">
          <Clock size={26} aria-hidden="true" />
        </span>
        <h1 className="mt-6 font-serif text-4xl text-ink font-semibold tracking-[-0.04em]">
          You&apos;re almost in.
        </h1>
        <p className="mt-3 text-muted">
          Your application is waiting for approval. Keep your reference number in case you
          need to contact the hostel office.
        </p>
        <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-sky px-4 py-2 text-sm text-brand-deep">
          Reference <strong className="font-semibold tracking-wide">{reference}</strong>
        </p>

        <ol className="mt-8 space-y-0">
          {timeline.map((t, i) => (
            <li key={t.title} className="relative flex gap-4 pb-6 last:pb-0">
              {i < timeline.length - 1 && (
                <span
                  className={`absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 ${
                    t.done ? "bg-brand" : "bg-line"
                  }`}
                  aria-hidden="true"
                />
              )}
              <span
                className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  t.done ? "bg-brand text-white" : "bg-sky text-brand"
                }`}
                aria-hidden="true"
              >
                <t.icon size={18} />
              </span>
              <div className="pt-1.5">
                <p className="font-medium text-ink">
                  {t.title}
                  {t.done && <span className="sr-only"> (done)</span>}
                </p>
                <p className="text-sm text-muted">{t.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap gap-3">
          <BackHomeLink className="rounded-full bg-brand px-6 py-3.5 text-sm font-medium text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] transition-colors hover:bg-brand-deep">
            Back to home
          </BackHomeLink>
          <Link
            href="/#rooms"
            className="rounded-full border border-line px-6 py-3.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
          >
            Browse rooms
          </Link>
        </div>
      </div>
    );
  }

  /* ----- Steps ----- */
  return (
    <div ref={topRef} className="scroll-mt-24">
      <h1 className="font-serif text-4xl text-ink font-semibold tracking-[-0.04em]">Create your account.</h1>
      <p className="mt-2 text-muted">
        Rooms are for students, so we&apos;ll ask about your studies. The hostel office
        approves every account before you can book.
      </p>

      {room && (
        <div className="mt-5 flex items-center gap-3 rounded-2xl bg-sky px-4 py-3 text-sm text-brand-deep">
          <BedDouble size={18} className="shrink-0" aria-hidden="true" />
          <span>
            You&apos;ll be able to reserve <strong className="font-semibold">Room {room}</strong>{" "}
            once your account is approved.
          </span>
        </div>
      )}

      <div className="mt-8">
        <Progress step={step} />
      </div>

      <form onSubmit={next} noValidate className="mt-8">
        <div key={step} className="animate-rise space-y-4">
          {/* Step 1: account */}
          {step === 0 && (
            <>
              <TextField
                id="fullName"
                label="Full name"
                autoComplete="name"
                value={form.fullName}
                onChange={(e) => set("fullName", e.target.value)}
                error={errors.fullName}
              />
              <TextField
                id="email"
                label="Email address"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => set("email", e.target.value)}
                error={errors.email}
              />
              <TextField
                id="phone"
                label="Phone number"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value)}
                error={errors.phone}
                hint="We'll text you when your account is approved."
              />
              <PasswordField
                id="password"
                label="Create a password"
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => set("password", e.target.value)}
                error={errors.password}
                hint="At least 8 characters, with a letter and a number."
              />
            </>
          )}

          {/* Step 2: education */}
          {step === 1 && (
            <>
              <ChoiceCards<StudentStatus>
                name="status"
                layout="grid"
                legend="Which of these describes you?"
                value={form.status}
                onChange={(v) => set("status", v)}
                error={errors.status}
                options={[
                  {
                    value: "current",
                    title: "I'm a current student",
                    description: "Enrolled at a university",
                    icon: <GraduationCap size={20} />,
                  },
                  {
                    value: "admitted",
                    title: "I've been admitted",
                    description: "Starting this academic year",
                    icon: <BookOpen size={20} />,
                  },
                  {
                    value: "not-student",
                    title: "I'm not a student",
                    description: "Not enrolled or admitted",
                    icon: <UserX size={20} />,
                  },
                ]}
              />

              {form.status === "not-student" && (
                <div className="animate-rise rounded-3xl bg-mist p-5 text-sm leading-relaxed text-ink">
                  Harmony rooms are only for students. If you&apos;ve applied to a university,
                  come back once you have your admission letter, and choose{" "}
                  <strong className="font-medium">I&apos;ve been admitted</strong>.
                </div>
              )}

              {(form.status === "current" || form.status === "admitted") && (
                <div className="animate-rise space-y-4 pt-2">
                  <div
                    className={`grid gap-4 ${form.institution === "Other" ? "sm:grid-cols-2" : ""}`}
                  >
                    <SelectField
                      id="institution"
                      label="University or college"
                      value={form.institution}
                      onChange={(v) => set("institution", v)}
                      options={[...institutions, { value: "Other", label: "Other school" }]}
                      error={errors.institution}
                    />
                    {form.institution === "Other" && (
                      <TextField
                        id="otherInstitution"
                        label="Name of your school"
                        value={form.otherInstitution}
                        onChange={(e) => set("otherInstitution", e.target.value)}
                        error={errors.otherInstitution}
                      />
                    )}
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <TextField
                      id="studentId"
                      label={isAdmitted ? "Admission reference" : "Student ID"}
                      value={form.studentId}
                      onChange={(e) => set("studentId", e.target.value)}
                      error={errors.studentId}
                    />
                    <TextField
                      id="programme"
                      label="Programme"
                      value={form.programme}
                      onChange={(e) => set("programme", e.target.value)}
                      error={errors.programme}
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <SelectField
                      id="level"
                      label="Level"
                      value={form.level}
                      onChange={(v) => set("level", v)}
                      options={levels}
                      error={errors.level}
                    />
                    <SelectField
                      id="completionYear"
                      label="Completion year"
                      value={form.completionYear}
                      onChange={(v) => set("completionYear", v)}
                      options={years}
                      error={errors.completionYear}
                    />
                  </div>
                </div>
              )}
            </>
          )}

          {/* Step 3: verification */}
          {step === 2 && (
            <>
              <div>
                <p className="text-[15px] font-medium text-ink">
                  {isAdmitted ? "Upload your admission letter" : "Upload your student ID card"}
                </p>
                <p className="mt-1 text-sm text-muted">
                  The hostel office uses this to confirm you&apos;re a student. JPG, PNG or PDF,
                  up to {MAX_FILE_MB} MB.
                </p>
              </div>

              {!form.document ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={onDrop}
                  className={`rounded-3xl border-2 border-dashed p-8 text-center transition-colors ${
                    dragging
                      ? "border-brand bg-sky"
                      : errors.document
                        ? "border-danger/60"
                        : "border-line hover:border-brand/50 hover:bg-mist"
                  }`}
                >
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sky text-brand">
                    <Upload size={22} aria-hidden="true" />
                  </span>
                  <p className="mt-4 text-sm text-ink">Drag your file here, or</p>
                  <button
                    id="document"
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    aria-describedby={errors.document ? "document-error" : undefined}
                    className="mt-3 rounded-full border border-line bg-white px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
                  >
                    Choose a file
                  </button>
                  <input
                    ref={fileInput}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={(e) => acceptFile(e.target.files?.[0])}
                  />
                </div>
              ) : (
                <div className="animate-rise flex items-center gap-4 rounded-3xl border border-line p-3 pr-4">
                  {previewUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={previewUrl}
                      alt="Preview of your uploaded document"
                      className="h-16 w-16 shrink-0 rounded-2xl object-cover"
                    />
                  ) : (
                    <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sky text-brand">
                      <FileText size={24} aria-hidden="true" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{form.document.name}</p>
                    <p className="flex items-center gap-1.5 text-xs text-ok">
                      <Check size={13} strokeWidth={2.5} aria-hidden="true" />
                      Uploaded, {formatSize(form.document.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={removeFile}
                    aria-label="Remove file"
                    className="rounded-full p-2 text-muted transition-colors hover:bg-mist hover:text-ink"
                  >
                    <X size={18} />
                  </button>
                </div>
              )}
              <FieldError id="document-error" message={errors.document} />

              <div className="pt-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-3xl border p-4 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand/15 ${
                    errors.confirm ? "border-danger/60" : "border-line hover:bg-mist"
                  }`}
                >
                  <input
                    id="confirm"
                    type="checkbox"
                    checked={form.confirm}
                    onChange={(e) => set("confirm", e.target.checked)}
                    aria-describedby={errors.confirm ? "confirm-error" : undefined}
                    className="peer sr-only"
                  />
                  <span
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors ${
                      form.confirm ? "border-brand bg-brand text-white" : "border-line bg-white"
                    }`}
                    aria-hidden="true"
                  >
                    {form.confirm && <Check size={13} strokeWidth={3} />}
                  </span>
                  <span className="text-sm leading-relaxed text-ink">
                    I confirm my details are correct, and I agree that the hostel office can
                    check them with my school.
                  </span>
                </label>
                <FieldError id="confirm-error" message={errors.confirm} />
              </div>
            </>
          )}

          {/* Step 4: review */}
          {step === 3 && (
            <>
              <ReviewSection
                title="Your account"
                onEdit={() => goTo(0)}
                rows={[
                  ["Name", form.fullName],
                  ["Email", form.email],
                  ["Phone", form.phone],
                ]}
              />
              <ReviewSection
                title="Education"
                onEdit={() => goTo(1)}
                rows={[
                  ["Status", isAdmitted ? "Admitted, starting soon" : "Current student"],
                  ["School", institutionName],
                  [isAdmitted ? "Admission ref." : "Student ID", form.studentId],
                  ["Programme", form.programme],
                  ["Level", form.level],
                  ["Completion", form.completionYear],
                ]}
              />
              <ReviewSection
                title="Verification"
                onEdit={() => goTo(2)}
                rows={[[isAdmitted ? "Admission letter" : "Student ID card", form.document?.name ?? ""]]}
              />
            </>
          )}
        </div>

        {submitError && (
          <p role="alert" className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
            {submitError}
          </p>
        )}

        {/* Navigation */}
        <div className="mt-8 flex items-center gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              disabled={submitting}
              className="flex h-11 items-center gap-2 rounded-full border border-line px-6 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand disabled:opacity-50"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              Back
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              type="submit"
              disabled={form.status === "not-student" && step === 1}
              className="flex h-11 flex-1 items-center justify-center rounded-full bg-brand text-sm font-medium text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] transition-colors hover:bg-brand-deep disabled:cursor-not-allowed disabled:bg-faded disabled:shadow-none"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              disabled={submitting}
              className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand text-sm font-medium text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] transition-colors hover:bg-brand-deep disabled:cursor-wait disabled:opacity-80"
            >
              {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
              {submitting ? "Sending application" : "Send for approval"}
            </button>
          )}
        </div>
      </form>

      <p className="mt-8 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href={room ? `/login?room=${encodeURIComponent(room)}` : "/login"}
          className="font-medium text-brand underline-offset-4 hover:underline"
        >
          Log in
        </Link>
      </p>
    </div>
  );
}
