/**
 * Small, dependency-free security helpers used on the client.
 *
 * The client is never the security boundary: the backend must repeat every
 * check here. These exist so the UI fails fast and never builds unsafe
 * strings (file names, URLs) from user or server data.
 */

/** Make a string safe to use as a download file name. */
export function safeFilename(input: string, fallback = "file"): string {
  const cleaned = input
    .normalize("NFKD")
    .replace(/[^\w.-]+/g, "-") // only letters, digits, _ . -
    .replace(/-+/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "") // no leading dots (hidden files) or dashes
    .slice(0, 80);
  return cleaned || fallback;
}

/**
 * Only allow redirects to paths inside this app, never to another site.
 * Use for any `?next=` style parameter (open-redirect protection).
 */
export function safeInternalPath(next: string | null | undefined, fallback = "/dashboard"): string {
  if (!next) return fallback;
  // Must start with a single "/" (not "//" or "/\", which browsers treat as another host).
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  try {
    const url = new URL(next, "https://hhms.invalid");
    if (url.origin !== "https://hhms.invalid") return fallback;
    return url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }
}
