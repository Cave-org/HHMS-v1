"use client";

import { useState, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { btn } from "@/components/dashboard/ui";
import { errorMessage } from "@/lib/api";

const dangerButton =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-[26px] bg-danger px-4 text-sm font-medium text-white transition-colors hover:bg-red-700 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-danger/30 disabled:pointer-events-none disabled:opacity-60 [&_svg]:size-4";

/** Asks before a change that can't be undone. The error, if any, shows in the dialog. */
export default function ConfirmDialog({
  open,
  onClose,
  title,
  description,
  confirmLabel,
  danger = false,
  onConfirm,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => Promise<void>;
  children?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function close() {
    if (busy) return;
    setError("");
    onClose();
  }

  async function confirm() {
    setBusy(true);
    setError("");
    try {
      await onConfirm();
      setBusy(false);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <Modal open={open} onClose={close} title={title} description={description}>
      {children}
      {error && (
        <p role="alert" className="mb-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={close} className={btn.secondary}>
          Keep it
        </button>
        <button
          type="button"
          onClick={confirm}
          disabled={busy}
          className={danger ? dangerButton : btn.primary}
        >
          {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
