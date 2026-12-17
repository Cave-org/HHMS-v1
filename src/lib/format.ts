/**
 * Display formatting. Keep all money and date formatting here so the whole
 * app shows them the same way.
 */

const PESEWAS_PER_CEDI = 100;

/** Pesewas → "GH₵ 1,800" (or "GH₵ 1,800.50" when there are pesewas). */
export function formatCedis(pesewas: number): string {
  const cedis = pesewas / PESEWAS_PER_CEDI;
  const hasPesewas = pesewas % PESEWAS_PER_CEDI !== 0;
  return (
    "GH₵ " +
    cedis.toLocaleString("en-US", {
      minimumFractionDigits: hasPesewas ? 2 : 0,
      maximumFractionDigits: 2,
    })
  );
}

/** Whole cedis typed by a person → pesewas. */
export function cedisToPesewas(cedis: number): number {
  return Math.round(cedis * PESEWAS_PER_CEDI);
}

/** Pesewas → whole cedis, for prefilling inputs. */
export function pesewasToCedis(pesewas: number): number {
  return pesewas / PESEWAS_PER_CEDI;
}

function toDate(iso: string): Date {
  // Date-only strings are parsed as UTC midnight; format in UTC so the day never shifts.
  return new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
}

/** "16 Dec 2026" */
export function formatDate(iso: string): string {
  return toDate(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** "16 Dec" */
export function formatShortDate(iso: string): string {
  return toDate(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

/** "16 Dec 2026, 14:05" */
export function formatDateTime(iso: string): string {
  return toDate(iso).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

/** "Ama Serwaa Boateng" → "AB" */
export function initials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}
