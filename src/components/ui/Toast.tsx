"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";

export type ToastTone = "success" | "error";
export type ToastMessage = { id: number; message: string; tone: ToastTone };

/** A single message at the bottom of the screen. Errors are announced assertively. */
export default function Toast({ toast, onDismiss }: { toast: ToastMessage | null; onDismiss: () => void }) {
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 lg:bottom-6 lg:justify-end lg:px-6"
    >
      {toast && (
        <div
          key={toast.id}
          role={toast.tone === "error" ? "alert" : "status"}
          className="animate-rise pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl bg-white py-3 pl-4 pr-2 font-geist text-sm font-medium text-neutral-950 shadow-[0_0_0_1px_rgb(23_23_23/0.06),0_12px_32px_-12px_rgb(0_0_0/0.2)]"
        >
          {toast.tone === "error" ? (
            <AlertCircle size={16} className="shrink-0 text-danger" aria-hidden="true" />
          ) : (
            <CheckCircle2 size={16} className="shrink-0 text-ok" aria-hidden="true" />
          )}
          <span className="flex-1">{toast.message}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
