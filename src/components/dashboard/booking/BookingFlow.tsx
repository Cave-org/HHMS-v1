"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, BedDouble, Check, Loader2, RotateCw } from "lucide-react";
import Photo from "@/components/landing/Photo";
import { unsplash } from "@/components/landing/unsplash";
import { errorMessage, ApiError } from "@/lib/api";
import type { RoomListing, RoomType } from "@/lib/domain/types";
import { formatCedis } from "@/lib/format";
import { bookingSchema } from "@/lib/validation/schemas";
import { useDashboard } from "../DashboardStore";
import EmptyState from "../EmptyState";
import { PanelHeader } from "../PageHeader";
import { btn, panel, tab } from "../ui";
import BookingSkeleton from "./BookingSkeleton";

type Step = 1 | 2 | 3;
const STEPS = ["Choose a room", "Choose a bed", "Confirm"] as const;
const TYPES: ("All" | RoomType)[] = ["All", "Single", "2-in-a-room", "4-in-a-room"];

/** Three steps: room, bed, confirm. The bed is held for the student until the deposit is paid. */
export default function BookingFlow() {
  const { data, permissions, listRooms, book, notify } = useDashboard();
  const router = useRouter();
  const preselect = useSearchParams().get("room");

  const [rooms, setRooms] = useState<RoomListing[] | null>(null);
  const [roomsError, setRoomsError] = useState<string | null>(null);
  const [step, setStep] = useState<Step>(1);
  const [type, setType] = useState<(typeof TYPES)[number]>("All");
  const [roomId, setRoomId] = useState<string | null>(null);
  const [bedId, setBedId] = useState<string | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const preselectDone = useRef(false);

  useEffect(() => {
    let cancelled = false;
    listRooms()
      .then((list) => {
        if (cancelled) return;
        setRooms(list);
        setRoomsError(null);
        // Coming from "Reserve" on the home page: jump straight to that room's beds (first load only).
        if (preselectDone.current) return;
        preselectDone.current = true;
        const wanted = list.find((r) => r.id === preselect && r.beds.some((b) => b.available));
        if (wanted) {
          setRoomId(wanted.id);
          setStep(2);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) setRoomsError(errorMessage(err));
      });
    return () => {
      cancelled = true;
    };
    // Load on first open and on each retry only, not whenever the store changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  if (!data) return <BookingSkeleton />;

  if (data.booking) {
    return (
      <EmptyState
        icon={BedDouble}
        title="You already have a booking"
        text={`${data.booking.bedLabel} in room ${data.booking.roomId} is booked for ${data.booking.period.toLowerCase()}.`}
        action={
          <Link href="/dashboard" className={btn.primary}>
            Go to overview
          </Link>
        }
      />
    );
  }

  if (!permissions.canBook) {
    return (
      <EmptyState
        icon={BedDouble}
        title="Booking opens once you're approved"
        text="The hall office is checking your student details. We'll let you know as soon as you can book."
        action={
          <Link href="/dashboard" className={btn.secondary}>
            Back to overview
          </Link>
        }
      />
    );
  }

  if (roomsError) {
    return (
      <EmptyState
        icon={RotateCw}
        title="We couldn't load the rooms"
        text={roomsError}
        action={
          <button type="button" onClick={() => setReloadKey((k) => k + 1)} className={btn.primary}>
            Try again
          </button>
        }
      />
    );
  }

  if (!rooms) return <BookingSkeleton />;

  const room = rooms.find((r) => r.id === roomId) ?? null;
  const bed = room?.beds.find((b) => b.id === bedId) ?? null;
  const shown = rooms.filter((r) => type === "All" || r.type === type);

  async function confirm() {
    const input = bookingSchema.safeParse({ roomId, bedId, agreeToRules: agreed });
    if (!input.success) {
      setError(input.error.issues[0]?.message ?? "Check your choices.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await book(input.data);
      notify("Bed held for you. Pay your deposit to confirm it.");
      router.push("/dashboard");
      // Pages stay alive in the background, so don't leave this one stuck on "Holding your bed".
      setBusy(false);
      setAgreed(false);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
      // Someone else took the bed: refresh the list and go back to choosing a bed.
      if (err instanceof ApiError && err.code === "conflict") {
        setBedId(null);
        setStep(2);
        setReloadKey((k) => k + 1);
      }
    }
  }

  return (
    <div className="space-y-6">
      <ol className="flex flex-wrap items-center gap-x-6 gap-y-2" aria-label="Booking steps">
        {STEPS.map((label, i) => {
          const n = (i + 1) as Step;
          const state = n < step ? "done" : n === step ? "current" : "upcoming";
          return (
            <li key={label} className="flex items-center gap-2.5 text-sm" aria-current={state === "current" ? "step" : undefined}>
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                  state === "done" ? "bg-ocean text-white" : state === "current" ? "bg-white text-ocean ring-2 ring-ocean" : "bg-neutral-100 text-neutral-400"
                }`}
                aria-hidden="true"
              >
                {state === "done" ? <Check size={14} /> : n}
              </span>
              <span className={state === "upcoming" ? "text-neutral-400" : "font-medium"}>{label}</span>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <section aria-labelledby="choose-room" className={`${panel} p-6`}>
          <PanelHeader
            id="choose-room"
            title="Choose a room"
            subtitle={`Prices are per bed for ${(data.billing?.period ?? "the semester").toLowerCase()}.`}
          />
          <div role="group" aria-label="Room type" className="mt-6 flex flex-wrap gap-1.5">
            {TYPES.map((t) => (
              <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(t)} className={tab(type === t)}>
                {t}
              </button>
            ))}
          </div>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((r) => {
              const free = r.beds.filter((b) => b.available).length;
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    disabled={free === 0}
                    onClick={() => {
                      setRoomId(r.id);
                      setBedId(null);
                      setStep(2);
                    }}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white text-left transition-colors hover:border-ocean disabled:cursor-not-allowed disabled:opacity-55 disabled:hover:border-neutral-200"
                  >
                    <span className="relative flex aspect-[16/10] items-center justify-center bg-aqua/25">
                      <BedDouble size={28} className="text-ocean/40" aria-hidden="true" />
                      {r.photo && (
                        <Photo src={unsplash(r.photo, 600)} alt={r.photoAlt ?? ""} className="absolute inset-0 h-full w-full object-cover" />
                      )}
                    </span>
                    <span className="flex flex-1 flex-col p-4">
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="font-semibold">Room {r.id}</span>
                        <span className="text-sm font-semibold tabular-nums">{formatCedis(r.pricePerSemester)}</span>
                      </span>
                      <span className="mt-0.5 text-sm text-neutral-500">
                        Block {r.block}, {r.floor.toLowerCase()}
                      </span>
                      <span className="mt-3 flex flex-wrap gap-1.5">
                        {[r.type, ...r.amenities].map((a) => (
                          <span key={a} className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                            {a}
                          </span>
                        ))}
                      </span>
                      <span className={`mt-auto pt-4 text-xs font-medium ${free ? "text-emerald-700" : "text-neutral-500"}`}>
                        {free === 0 ? "Full" : `${free} of ${r.beds.length} bed${r.beds.length > 1 ? "s" : ""} free`}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {shown.length === 0 && <p className="mt-6 text-sm text-neutral-500">No rooms of this type right now.</p>}
        </section>
      )}

      {step === 2 && room && (
        <section aria-labelledby="choose-bed" className={`${panel} p-6`}>
          <PanelHeader
            id="choose-bed"
            title={`Choose a bed in room ${room.id}`}
            subtitle={`${room.type}, block ${room.block}, ${room.floor.toLowerCase()}.`}
            action={
              <button type="button" onClick={() => setStep(1)} className={btn.ghost}>
                <ArrowLeft aria-hidden="true" />
                Other rooms
              </button>
            }
          />
          <div role="radiogroup" aria-label="Beds" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {room.beds.map((b) => {
              const selected = bedId === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!b.available}
                  onClick={() => {
                    setBedId(b.id);
                    setError("");
                  }}
                  className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors disabled:cursor-not-allowed disabled:bg-neutral-50 disabled:text-neutral-400 ${
                    selected ? "border-ocean bg-ocean/5 shadow-[0_0_0_1px_var(--color-ocean)]" : "border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  <BedDouble size={18} className={selected ? "text-ocean" : "text-neutral-400"} aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-medium">{b.label}</span>
                    <span className="block text-xs">{b.available ? "Free" : "Taken"}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {error && (
            <p role="alert" className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}
          <div className="mt-6 flex justify-end">
            <button type="button" disabled={!bed} onClick={() => setStep(3)} className={btn.primary}>
              Continue
            </button>
          </div>
        </section>
      )}

      {step === 3 && room && bed && (
        <section aria-labelledby="confirm-booking" className={`${panel} p-6`}>
          <PanelHeader
            id="confirm-booking"
            title="Check and confirm"
            action={
              <button type="button" onClick={() => setStep(2)} disabled={busy} className={btn.ghost}>
                <ArrowLeft aria-hidden="true" />
                Back
              </button>
            }
          />
          <dl className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Room", `${room.id}, block ${room.block}`],
              ["Bed", bed.label],
              ["Room type", room.type],
              ["Accommodation", formatCedis(room.pricePerSemester)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-neutral-500">{label}</dt>
                <dd className="mt-1 text-sm font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6 rounded-2xl bg-aqua/25 px-4 py-3 text-sm leading-relaxed text-neutral-700">
            We&apos;ll hold this bed for you for 3 days. Pay the deposit in that time to confirm it. Utilities and the
            maintenance levy are added to your bill, and you can pay the rest in parts before the due date.
          </p>

          <div className="mt-6 border-t border-neutral-100 pt-6">
            <p className="text-sm font-medium">Hall rules</p>
            <ul className="mt-3 space-y-2">
              {data.hall.rules.map((r) => (
                <li key={r} className="flex gap-3 text-sm text-neutral-600">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean-2" aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  setError("");
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-ocean)]"
              />
              I&apos;ve read the hall rules and agree to follow them.
            </label>
          </div>

          {error && (
            <p role="alert" className="mt-5 rounded-xl bg-red-50 px-3.5 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" onClick={confirm} disabled={busy} className={btn.primary}>
              {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
              {busy ? "Holding your bed" : "Hold this bed"}
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
