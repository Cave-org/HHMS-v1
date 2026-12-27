"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, BedDouble, Eye, EyeOff, GraduationCap, Loader2, UserCheck } from "lucide-react";
import { authField, authInput, authSubmit } from "@/components/auth/AuthShell";
import { authApi, errorMessage, isMockData } from "@/lib/api";
import type { Session } from "@/lib/api/types";
import { landingPath } from "@/lib/security";
import { fieldErrors, id as idSchema } from "@/lib/validation/common";
import { loginSchema } from "@/lib/validation/schemas";

type Role = "Student" | "Staff";
type Errors = { identifier?: string; password?: string; form?: string };

export default function LoginForm() {
  const params = useSearchParams();
  const router = useRouter();
  // Only accept a well-formed room id from the URL; anything else is ignored.
  const roomParam = params.get("room");
  const room = roomParam && idSchema.safeParse(roomParam).success ? roomParam : null;

  const [role, setRole] = useState<Role>("Student");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [note, setNote] = useState("");
  const expired = params.get("expired") === "1";
  // Already signed in? Offer the way back instead of a blank form.
  const [signedIn, setSignedIn] = useState<Session | null>(null);

  useEffect(() => {
    if (expired) return;
    let live = true;
    authApi()
      .getSession()
      .then((s) => {
        if (live) setSignedIn(s);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [expired]);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    setNote("");
    const result = loginSchema.safeParse({ identifier, password });
    if (!result.success) {
      const e = fieldErrors(result.error);
      setErrors(e);
      document.getElementById(e.identifier ? "identifier" : "password")?.focus();
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      // The server says who this is; the Student/Staff switch only changes the hints.
      const { role: signedInAs } = await authApi().login(result.data);
      // Never redirect to a URL from the query string without checking it stays on this site.
      const destination =
        signedInAs === "student" && room
          ? `/dashboard/book?room=${encodeURIComponent(room)}`
          : landingPath(signedInAs, params.get("next"));
      router.replace(destination);
      // Next.js keeps this page alive in the background after we leave, so reset it now:
      // otherwise coming back shows a stuck "Logging in" button and still holds the password.
      setPassword("");
      setShowPassword(false);
      setSubmitting(false);
    } catch (err) {
      setErrors({ form: errorMessage(err) });
      setSubmitting(false);
      setPassword("");
      document.getElementById("password")?.focus();
    }
  }

  return (
    <>
      {room && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl bg-sky px-4 py-3 text-sm text-brand-deep">
          <BedDouble size={18} className="shrink-0" aria-hidden="true" />
          <span>
            Log in to reserve <strong className="font-semibold">Room {room}</strong>. New here?{" "}
            <Link href={`/signup?room=${encodeURIComponent(room)}`} className="font-medium underline underline-offset-4">
              Create an account
            </Link>
          </span>
        </div>
      )}

      {signedIn && !room && (
        <div role="status" className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl bg-sky px-4 py-3 text-sm text-brand-deep">
          <UserCheck size={18} className="shrink-0" aria-hidden="true" />
          <span className="min-w-0 flex-1">
            You&apos;re signed in as <strong className="font-semibold">{signedIn.name}</strong>.
          </span>
          <Link
            href={landingPath(signedIn.role, params.get("next"))}
            className="inline-flex items-center gap-1 font-medium underline-offset-4 hover:underline"
          >
            {signedIn.role === "staff" ? "Go to the hall office" : "Go to your dashboard"}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      )}

      {expired && !room && (
        <p role="status" className="mt-6 rounded-2xl bg-sky px-4 py-3 text-sm text-brand-deep">
          You were signed out. Log in again to carry on where you left off.
        </p>
      )}

      <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
        <div role="radiogroup" aria-label="Log in as" className="mb-2 inline-flex rounded-full bg-mist p-1">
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
          <label htmlFor="identifier" className={authField(Boolean(errors.identifier))}>
            <span className="sr-only">{role === "Student" ? "Student ID or email" : "Staff email"}</span>
            <input
              id="identifier"
              type="text"
              name="identifier"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errors.identifier) setErrors({ ...errors, identifier: undefined });
              }}
              aria-invalid={Boolean(errors.identifier)}
              aria-describedby={errors.identifier ? "identifier-error" : undefined}
              className={authInput}
              placeholder={role === "Student" ? "Student ID or email" : "Staff email"}
            />
          </label>
          {errors.identifier && (
            <p id="identifier-error" className="mt-1.5 px-5 text-xs text-danger">
              {errors.identifier}
            </p>
          )}
        </div>

        <div>
          <div className={`${authField(Boolean(errors.password))} gap-3`}>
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
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? "password-error" : undefined}
                placeholder="Password"
                className={authInput}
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
          <div className="mt-1.5 flex items-start justify-between gap-4 px-5">
            <p id="password-error" className="text-xs text-danger">
              {errors.password}
            </p>
            <Link href="/forgot-password" className="shrink-0 text-xs font-medium text-brand hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>

        {role === "Staff" && isMockData && (
          <p className="px-5 text-xs text-muted">
            Preview: sign in with <span className="font-medium text-ink">office@harmony.example</span> and any password.
          </p>
        )}

        {errors.form && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
            {errors.form}
          </p>
        )}

        <button type="submit" disabled={submitting} className={authSubmit}>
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
