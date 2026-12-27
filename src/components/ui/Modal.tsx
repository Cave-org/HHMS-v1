"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

// Stop the page behind a modal from scrolling, without the layout jumping.
export function lockPageScroll() {
  const root = document.documentElement;
  if (root.dataset.scrollLocked) return;
  const scrollbar = window.innerWidth - root.clientWidth;
  root.dataset.scrollLocked = "true";
  root.style.overflow = "hidden";
  if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
}

export function unlockPageScroll() {
  const root = document.documentElement;
  delete root.dataset.scrollLocked;
  root.style.overflow = "";
  root.style.paddingRight = "";
}

/**
 * Accessible modal built on the native <dialog>.
 * The parent owns `open`. Escape, the X button and clicking outside all call
 * onClose. Leaving the page closes it too, so it never reopens on its own.
 */
export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  size = "md",
  sheet = false,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  size?: "md" | "lg";
  /** On phones, slide up from the bottom edge instead of opening in the middle. */
  sheet?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  // Unique per dialog: a page can hold several, and each title must be its own.
  const uid = useId();
  const titleId = `${uid}-title`;
  const descriptionId = `${uid}-description`;

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      lockPageScroll();
    } else if (!open && d.open) {
      d.close();
      unlockPageScroll();
    }
  }, [open]);

  // Escape closes the native dialog: tell the parent. Clean up on leave.
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onNativeClose = () => {
      unlockPageScroll();
      onCloseRef.current();
    };
    d.addEventListener("close", onNativeClose);
    return () => {
      d.removeEventListener("close", onNativeClose);
      if (d.open) {
        d.close();
        onCloseRef.current();
      }
      unlockPageScroll();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={`dash-dialog m-auto max-h-[calc(100dvh-2rem)] w-[min(92vw,var(--w))] overflow-y-auto overscroll-contain rounded-3xl bg-white p-0 font-geist text-neutral-950 shadow-[0_0_0_1px_rgb(23_23_23/0.06),0_24px_60px_-20px_rgb(0_0_0/0.3)] ${
        size === "lg" ? "[--w:640px]" : "[--w:480px]"
      }${sheet ? " dialog-sheet max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none max-sm:pb-[env(safe-area-inset-bottom)]" : ""}`}
    >
      {open && (
        <div className="p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id={titleId} className="text-lg font-semibold tracking-[-0.02em]">
                {title}
              </h2>
              {description && (
                <p id={descriptionId} className="mt-1 text-sm text-neutral-500">
                  {description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="-mr-1.5 -mt-1 flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950"
            >
              <X size={16} />
            </button>
          </div>
          <div className="mt-6">{children}</div>
        </div>
      )}
    </dialog>
  );
}
