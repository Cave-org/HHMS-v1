"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, EyeOff, GraduationCap, Loader2, BedDouble } from "lucide-react";

type Role = "Student" | "Staff";
type Errors = { identifier?: string; password?: string };

const fieldBase =
  "flex h-14 items-center rounded-full border bg-white px-6 transition-[border-color,box-shadow] duration-200 focus-within:ring-4";

export default function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  const room = params.get("room");

  const [role, setRole] = useState<Role>("Student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState("");

  function validate(): Errors {
    const e: Errors = {};
    if (!identifier.trim()) {
      e.identifier =
        role === "Student" ? "Enter your student ID or email." : "Enter your staff email.";
    }
    if (!password) e.password = "Enter your password.";
    return e;
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    setNote("");
    if (Object.keys(e).length > 0) {
      document.getElementById(e.identifier ? "identifier" : "password")?.focus();
      return;
    }
    setSubmitting(true);
    // TODO: connect to authentication once the backend is decided.
    await new Promise((r) => setTimeout(r, 900));
    // Prototype: any details open the sample student dashboard.
    router.push("/dashboard");
  }

  const fieldClass = (hasError: boolean) =>
    `${fieldBase} ${
      hasError
        ? "border-danger focus-within:ring-danger/15"
        : "border-line focus-within:border-brand focus-within:ring-brand/15"
    }`;

  return (
    <>
      {room && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-sky px-4 py-3 text-sm text-brand-deep">
          <BedDouble size={18} className="shrink-0" aria-hidden="true" />
          <span>
            Log in to reserve <strong className="font-semibold">Room {room}</strong>. New here?{" "}
            <Link
              href={`/signup?room=${encodeURIComponent(room)}`}
              className="font-medium underline underline-offset-4"
            >
              Create an account
            </Link>
          </span>
        </div>
      )}

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <div
          role="radiogroup"
          aria-label="Log in as"
          className="mb-2 inline-flex rounded-full bg-mist p-1"
        >
          {(["Student", "Staff"] as Role[]).map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={role === r}
              onClick={() => {
                setRole(r);
                setErrors({});
              }}
              className={`rounded-full px-5 py-1.5 text-sm transition-all duration-200 ${
                role === r ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="identifier" className={fieldClass(!!errors.identifier)}>
            <span className="sr-only">
              {role === "Student" ? "Student ID or email" : "Staff email"}
            </span>
            <input
              id="identifier"
              type="text"
              name="identifier"
              autoComplete="username"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errors.identifier) setErrors({ ...errors, identifier: undefined });
              }}
              aria-invalid={!!errors.identifier}
              aria-describedby={errors.identifier ? "identifier-error" : undefined}
              className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted focus-visible:outline-none"
              placeholder={role === "Student" ? "Student ID or email" : "Staff email"}
            />
          </label>
          {errors.identifier && (
            <p id="identifier-error" className="mt-1.5 px-6 text-xs text-danger">
              {errors.identifier}
            </p>
          )}
        </div>

        <div>
          <div className={`${fieldClass(!!errors.password)} gap-3`}>
            <label htmlFor="password" className="min-w-0 flex-1">
              <span className="sr-only">Password</span>
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors({ ...errors, password: undefined });
                }}
                aria-invalid={!!errors.password}
                aria-describedby={errors.password ? "password-error" : undefined}
                placeholder="Password"
                className="w-full bg-transparent text-[15px] text-ink outline-none placeholder:text-muted focus-visible:outline-none"
              />
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="-mr-2 rounded-full p-2 text-muted transition-colors hover:bg-mist hover:text-ink"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          <div className="mt-1.5 flex items-start justify-between gap-4 px-6">
            <p id="password-error" className="text-xs text-danger">
              {errors.password}
            </p>
            <button
              type="button"
              onClick={() =>
                setNote("Password reset isn't available yet. Ask the hostel office for help.")
              }
              className="shrink-0 text-xs font-medium text-brand hover:underline"
            >
              Forgot password?
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3.5 text-sm font-medium text-white shadow-[0_6px_14px_-8px_rgba(31,79,209,0.45)] transition-colors hover:bg-brand-deep disabled:cursor-wait disabled:opacity-80"
        >
          {submitting && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
          {submitting ? "Logging in" : "Log in"}
        </button>

        {note && (
          <p role="status" className="animate-fade rounded-2xl bg-sky px-4 py-3 text-sm text-brand-deep">
            {note}
          </p>
        )}

        <div className="flex items-center gap-3 py-1 text-xs text-faded" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          or
          <span className="h-px flex-1 bg-line" />
        </div>

        <button
          type="button"
          onClick={() => setNote("School sign-in isn't connected yet. This screen is a preview.")}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-line py-3.5 text-sm font-medium text-ink transition-colors hover:border-brand hover:text-brand"
        >
          <GraduationCap size={16} aria-hidden="true" />
          Continue with school SSO
        </button>
      </form>
    </>
  );
}
