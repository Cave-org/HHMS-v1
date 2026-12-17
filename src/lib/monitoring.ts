/**
 * Error reporting. Today it only logs to the browser console in development.
 * TODO(ops): send to an error tracker (e.g. Sentry) here, and nowhere else,
 * so the whole app reports errors the same way. Never send passwords, tokens
 * or form contents.
 */
export function reportError(error: unknown, context?: Record<string, string>) {
  if (process.env.NODE_ENV !== "production") {
    console.error("[HHMS]", error, context ?? "");
  }
}
