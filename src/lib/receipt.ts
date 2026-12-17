import type { Payment, RoomAssignment, Student } from "@/lib/domain/types";
import { formatCedis, formatDate } from "@/lib/format";
import { safeFilename } from "@/lib/security";

/**
 * Plain-text receipt, generated in the browser from data already on screen.
 * TODO(backend): replace with a signed PDF from the server so receipts can be verified.
 */
export function receiptText(payment: Payment, student: Student, room: RoomAssignment | null): string {
  return [
    "HARMONY HOSTEL",
    "Payment receipt",
    "",
    `Receipt number:  ${payment.id}`,
    `Date:            ${formatDate(payment.date)}`,
    `Student:         ${student.fullName} (${student.studentId})`,
    `Room:            ${room ? `${room.roomId}, Block ${room.block}` : "Not assigned yet"}`,
    `Semester:        ${payment.term}`,
    `Paid with:       ${payment.method}`,
    `Amount:          ${formatCedis(payment.amount)}`,
    `Status:          ${payment.status}`,
    "",
    "Thank you. Keep this receipt for your records.",
  ].join("\n");
}

export function receiptFilename(payment: Payment): string {
  return `${safeFilename(`Harmony-receipt-${payment.id}`, "Harmony-receipt")}.txt`;
}

/** Trigger a download of `content` in the browser. */
export function downloadTextFile(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.rel = "noopener";
  a.click();
  // Give the browser a moment to start the download before freeing the URL.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
