"use client";

import { useState, type FormEvent } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { authField, authInput, authSubmit } from "@/components/auth/AuthShell";
import { authApi, errorMessage } from "@/lib/api";
import { forgotPasswordSchema } from "@/lib/validation/schemas";

export default function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const result = forgotPasswordSchema.safeParse({ email });
    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid email address.");
      document.getElementById("email")?.focus();
      return;
    }
    setError("");
    setBusy(true);
    try {
      await authApi().requestPasswordReset(result.data);
      setSentTo(result.data.email);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (sentTo) {
    // Same message whether or not the account exists, so the page can't be
    // used to find out who has an account.
    return (
      <div role="status" className="animate-rise mt-8 rounded-3xl bg-sky p-6">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-brand">
          <MailCheck size={18} aria-hidden="true" />
        </span>
        <p className="mt-4 font-medium text-ink">Check your email</p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          If an account uses <strong className="font-medium text-ink">{sentTo}</strong>, we&apos;ve sent a link to reset
          the password. It works for 30 minutes. Check your spam folder if it doesn&apos;t arrive.
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="mt-4 text-sm font-medium text-brand hover:underline"
        >
          Use a different email
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4" noValidate>
      <div>
        <label htmlFor="email" className={authField(Boolean(error))}>
          <span className="sr-only">Email address</span>
          <input
            id="email"
            type="email"
            name="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setError("");
            }}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "email-error" : undefined}
            placeholder="Email address"
            className={authInput}
          />
        </label>
        {error && (
          <p id="email-error" role="alert" className="mt-1.5 px-5 text-xs text-danger">
            {error}
          </p>
        )}
      </div>
      <button type="submit" disabled={busy} className={authSubmit}>
        {busy && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
        {busy ? "Sending link" : "Send reset link"}
      </button>
    </form>
  );
}
