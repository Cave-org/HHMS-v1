"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { X, Check, BedSingle } from "lucide-react";
import Photo from "./Photo";
import { unsplash } from "./unsplash";
import { cedis, freeBedsText, type Room } from "./rooms-data";

// Stop the page behind the dialog from scrolling, without the layout jumping
// when the scrollbar disappears.
function lockPageScroll() {
  const root = document.documentElement;
  if (root.dataset.scrollLocked) return;
  const scrollbar = window.innerWidth - root.clientWidth;
  root.dataset.scrollLocked = "true";
  root.style.overflow = "hidden";
  if (scrollbar > 0) root.style.paddingRight = `${scrollbar}px`;
}

function unlockPageScroll() {
  const root = document.documentElement;
  delete root.dataset.scrollLocked;
  root.style.overflow = "";
  root.style.paddingRight = "";
}

/**
 * Room details in a native <dialog>.
 * The parent passes the last room the visitor chose plus an openKey that changes
 * on every open request, so the same room always reopens. Each openKey opens the
 * dialog once only: when Next.js brings the home page back (for example after
 * "Back to home" on the login page), the dialog stays closed.
 * Closing (X button, Escape, clicking outside, or leaving the page) unlocks the page.
 */
export default function RoomDialog({
  room,
  openKey,
}: {
  room: Room | null;
  openKey: number;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const handledKey = useRef(0);
  const shown = room;

  // Open once per request
  useEffect(() => {
    const d = ref.current;
    if (!d || !room || openKey === 0 || openKey === handledKey.current) return;
    handledKey.current = openKey;
    if (!d.open) d.showModal();
    d.scrollTop = 0;
    lockPageScroll();
  }, [room, openKey]);

  // Unlock on close; close and unlock if the page is hidden or left
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    // The close event can arrive late; ignore it if the dialog has reopened since
    const onClose = () => {
      if (!d.open) unlockPageScroll();
    };
    d.addEventListener("close", onClose);
    return () => {
      d.removeEventListener("close", onClose);
      if (d.open) d.close();
      unlockPageScroll();
    };
  }, []);

  function close() {
    ref.current?.close();
    unlockPageScroll();
  }

  return (
    <dialog
      ref={ref}
      onClick={(e) => {
        // A click on the dialog element itself is a click on the backdrop
        if (e.target === ref.current) close();
      }}
      aria-labelledby="room-dialog-title"
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(92vw,900px)] overflow-y-auto overscroll-contain rounded-3xl bg-white p-0 text-ink shadow-pop"
    >
      {shown && (
        <div className="grid md:grid-cols-2">
          <div className="relative flex aspect-[4/3] items-center justify-center bg-linear-to-b from-ice to-white md:aspect-auto md:min-h-[480px]">
            <BedSingle size={44} className="text-brand" aria-hidden="true" />
            {shown.photo && (
              <Photo
                key={shown.id}
                src={unsplash(shown.photo, 1000)}
                alt={shown.photoAlt ?? `Room ${shown.id}`}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <button
              type="button"
              onClick={close}
              aria-label="Close room details"
              className="absolute right-4 top-4 rounded-full bg-white/90 p-2 text-ink shadow-sm backdrop-blur transition-colors hover:bg-white md:hidden"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex flex-col p-7 sm:p-9">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-muted">Block {shown.block}</p>
                <h2 id="room-dialog-title" className="mt-1 font-serif text-3xl text-ink font-semibold tracking-[-0.04em]">
                  Room {shown.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close room details"
                className="-mr-2 -mt-1 hidden rounded-full p-2 text-muted transition-colors hover:bg-mist hover:text-ink md:block"
              >
                <X size={20} />
              </button>
            </div>

            <p className={`mt-3 text-sm ${shown.freeBeds === 0 ? "text-muted" : "font-medium text-brand"}`}>
              {freeBedsText(shown)}
            </p>

            <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-line py-6">
              <div>
                <dt className="text-xs text-muted">Room type</dt>
                <dd className="mt-1 font-medium">{shown.type}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Price per bed</dt>
                <dd className="mt-1 font-medium">
                  {cedis(shown.price)}{" "}
                  <span className="whitespace-nowrap font-normal text-muted">a semester</span>
                </dd>
              </div>
            </dl>

            <h3 className="mt-6 text-sm font-medium text-ink">What&apos;s included</h3>
            <ul className="mt-3 space-y-2.5">
              {[...shown.amenities, "Repairs tracked in the app"].map((a) => (
                <li key={a} className="flex items-center gap-2.5 text-sm text-ink">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky text-brand">
                    <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                  </span>
                  {a}
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-8">
              {shown.freeBeds === 0 ? (
                <p className="rounded-full bg-mist py-3.5 text-center text-sm font-medium text-muted">
                  Every bed in this room is taken
                </p>
              ) : (
                <Link
                  href={`/login?room=${encodeURIComponent(shown.id)}`}
                  onClick={close}
                  className="block rounded-full bg-brand py-3.5 text-center text-sm font-medium text-white shadow-[0_1px_2px_rgb(54_116_181/0.25)] transition-colors hover:bg-brand-deep"
                >
                  Reserve this room
                </Link>
              )}
              <p className="mt-3 text-center text-xs text-muted">
                Hold your bed with a first payment. Pay the rest in parts.
              </p>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
