import { z } from "zod";

/**
 * Building blocks shared by every form schema.
 *
 * Validation runs in the browser for fast feedback, and the same schemas are
 * meant to run on the server too (they have no browser-only code). Never trust
 * the client: the backend must parse every request with these or stricter rules.
 */

// Control characters (except tab/newline) have no place in user text and can be
// used to smuggle content past filters.
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/;

/** Trimmed text with length limits and no control characters. */
export function text(opts: { min?: number; max: number; label: string }) {
  const { min = 0, max, label } = opts;
  return z
    .string()
    .trim()
    .min(min, min <= 1 ? `Enter ${label}.` : `${capitalise(label)} needs at least ${min} characters.`)
    .max(max, `${capitalise(label)} can be at most ${max} characters.`)
    .refine((v) => !CONTROL_CHARS.test(v), `${capitalise(label)} contains characters that aren't allowed.`);
}

export const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254, "That email address is too long.")
  .pipe(z.email("Enter a valid email address, like ama@example.com."));

/** Ghana numbers: 0XX XXX XXXX or +233 XX XXX XXXX. Spaces and dashes are removed. */
export const ghanaPhone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .refine((v) => /^(?:\+233|0)\d{9}$/.test(v), "Enter a Ghana phone number, like 024 000 0000.");

/** Rules for any new password the user chooses. */
export const newPassword = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(128, "Use at most 128 characters.")
  .refine((v) => /[A-Za-z]/.test(v) && /\d/.test(v), "Use at least one letter and one number.");

/** Opaque ids from the API: letters, digits, dashes and underscores only. */
export const id = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[A-Za-z0-9_-]+$/, "Invalid reference.");

function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export type FieldErrors<T> = Partial<Record<keyof T & string, string>>;

/**
 * Turn a failed parse into one message per field, for showing under inputs.
 * Usage:
 *   const result = schema.safeParse(values);
 *   if (!result.success) setErrors(fieldErrors(result.error));
 */
export function fieldErrors<T>(error: z.ZodError<T>): FieldErrors<T> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!(key in out)) out[key] = issue.message;
  }
  return out as FieldErrors<T>;
}
