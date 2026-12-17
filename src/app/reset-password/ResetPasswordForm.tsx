"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { authField, authInput, authSubmit } from "@/components/auth/AuthShell";
import { authApi, errorMessage } from "@/lib/api";
import { fieldErrors } from "@/lib/validation/common";
import { resetPasswordSchema } from "@/lib/validation/schemas";

type Errors = { token?: string; password?: string; confirm?: string; form?: string };

export default function ResetPasswordForm() {
  const token = useSearchParams().get("token") ?? "";
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const result = resetPasswordSchema.safeParse({ token, password, confirm });
    if (!result.success) {
      const e = fieldErrors(result.error);
      setErrors(e);
      if (!e.token) document.getElementById(e.password ? "new-password" : "confirm-password")?.focus();
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      await authApi().resetPassword(result.data);
      setDone(true);
    } catch (err) {
      setErrors({ form: errorMessage(err) });
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="animate-rise mt-8 rounded-3xl bg-sky p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-ok">
          <CheckCircle2 size={18} aria-hidden="true" />
        </span>
        <p className="mt-4 font-medium text-ink">Password changed</p>
        <p className="mt-1 text-sm text-muted">
          You&apos;ve been signed out everywhere else. Log in with your new password.
        </p>
        <Link href="/login" className={`${authSubmit} mt-5`}>
          Log in
        </Link>
      </div>
    );
  }

  if (!token) {
    return (
      <p role="alert" className="mt-8 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
        This page needs the link from your reset email. Open the link from the email, or ask for a new one.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
      <div>
        <div className={`${authField(Boolean(errors.password))} gap-3`}>
          <label htmlFor="new-password" className="min-w-0 flex-1">
            <span className="sr-only">New password</span>
            <input
              id="new-password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setErrors((x) => ({ ...x, password: undefined }));
              }}
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "new-password-error" : undefined}
              placeholder="New password"
              className={authInput}
            />
          </label>
          <button
            type="button"
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide passwords" : "Show passwords"}
            aria-pressed={show}
            className="-mr-2 rounded-full p-2 text-muted transition-colors hover:bg-mist hover:text-ink"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && (
          <p id="new-password-error" className="mt-1.5 px-5 text-xs text-danger">
            {errors.password}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="confirm-password" className={authField(Boolean(errors.confirm))}>
          <span className="sr-only">Type it again</span>
          <input
            id="confirm-password"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => {
              setConfirm(e.target.value);
              setErrors((x) => ({ ...x, confirm: undefined }));
            }}
            aria-invalid={Boolean(errors.confirm)}
            aria-describedby={errors.confirm ? "confirm-password-error" : undefined}
            placeholder="Type it again"
            className={authInput}
          />
        </label>
        {errors.confirm && (
          <p id="confirm-password-error" className="mt-1.5 px-5 text-xs text-danger">
            {errors.confirm}
          </p>
        )}
      </div>

      {(errors.form || errors.token) && (
        <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
          {errors.form ?? errors.token}
        </p>
      )}

      <button type="submit" disabled={busy} className={authSubmit}>
        {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
        {busy ? "Saving" : "Save new password"}
      </button>
    </form>
  );
}
