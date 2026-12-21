"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import Field from "@/components/dashboard/Field";
import Modal from "@/components/ui/Modal";
import { btn, input } from "@/components/dashboard/ui";
import { errorMessage } from "@/lib/api";
import { cedisToPesewas } from "@/lib/format";
import { fieldErrors } from "@/lib/validation/common";
import { AMENITIES, FLOORS, ROOM_TYPES, createRoomSchema } from "@/lib/validation/schemas";
import { useAdmin } from "./AdminStore";

type Errors = Partial<Record<"id" | "floor" | "type" | "pricePerSemester" | "amenities" | "form", string>>;

export default function AddRoomDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { createRoom } = useAdmin();
  const [id, setId] = useState("");
  const [floor, setFloor] = useState<string>("");
  const [type, setType] = useState<string>("");
  const [price, setPrice] = useState("");
  const [amenities, setAmenities] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState(false);

  function reset() {
    setId("");
    setFloor("");
    setType("");
    setPrice("");
    setAmenities([]);
    setErrors({});
    setBusy(false);
  }

  function close() {
    if (busy) return;
    onClose();
    setTimeout(reset, 250);
  }

  async function submit() {
    const cedis = Number(price.replace(/,/g, ""));
    const result = createRoomSchema.safeParse({
      id,
      floor: floor || undefined,
      type: type || undefined,
      pricePerSemester: price.trim() && Number.isFinite(cedis) ? cedisToPesewas(cedis) : undefined,
      amenities,
    });
    if (!result.success) {
      const e = fieldErrors(result.error) as Errors;
      setErrors(e);
      const first = (["id", "floor", "type", "pricePerSemester"] as const).find((k) => e[k]);
      if (first) document.getElementById(`room-${first}`)?.focus();
      return;
    }
    setBusy(true);
    setErrors({});
    try {
      await createRoom(result.data);
      onClose();
      setTimeout(reset, 250);
    } catch (err) {
      setErrors({ form: errorMessage(err) });
      setBusy(false);
    }
  }

  const select = (bad: boolean) =>
    `${input} appearance-none bg-[url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%23737373' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")] bg-[position:right_12px_center] bg-no-repeat pr-10 ${
      bad ? "border-danger focus:border-danger focus:ring-danger/15" : ""
    }`;

  return (
    <Modal open={open} onClose={close} title="Add a room" description="Students can book its beds straight away.">
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            id="room-id"
            label="Room number"
            placeholder="e.g. A-215"
            value={id}
            maxLength={5}
            autoComplete="off"
            hint="Block letter, dash, three digits"
            error={errors.id}
            onChange={(e) => {
              setId(e.target.value);
              setErrors((x) => ({ ...x, id: undefined }));
            }}
          />
          <Field
            id="room-pricePerSemester"
            label="Price per semester (GH₵)"
            inputMode="decimal"
            placeholder="e.g. 3,800"
            value={price}
            error={errors.pricePerSemester}
            onChange={(e) => {
              setPrice(e.target.value);
              setErrors((x) => ({ ...x, pricePerSemester: undefined }));
            }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="room-floor" className="mb-2 block text-sm font-medium">
              Floor
            </label>
            <select
              id="room-floor"
              value={floor}
              onChange={(e) => {
                setFloor(e.target.value);
                setErrors((x) => ({ ...x, floor: undefined }));
              }}
              aria-invalid={Boolean(errors.floor)}
              aria-describedby={errors.floor ? "room-floor-error" : undefined}
              className={select(Boolean(errors.floor))}
            >
              <option value="">Choose a floor</option>
              {FLOORS.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </select>
            {errors.floor && (
              <p id="room-floor-error" className="mt-1.5 text-xs text-danger">
                {errors.floor}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="room-type" className="mb-2 block text-sm font-medium">
              Room type
            </label>
            <select
              id="room-type"
              value={type}
              onChange={(e) => {
                setType(e.target.value);
                setErrors((x) => ({ ...x, type: undefined }));
              }}
              aria-invalid={Boolean(errors.type)}
              aria-describedby={errors.type ? "room-type-error" : undefined}
              className={select(Boolean(errors.type))}
            >
              <option value="">Choose a type</option>
              {ROOM_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
            {errors.type && (
              <p id="room-type-error" className="mt-1.5 text-xs text-danger">
                {errors.type}
              </p>
            )}
          </div>
        </div>

        <fieldset>
          <legend className="mb-2 text-sm font-medium">
            Amenities <span className="font-normal text-neutral-400">(optional)</span>
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {AMENITIES.map((a) => {
              const on = amenities.includes(a);
              return (
                <label
                  key={a}
                  className={`inline-flex h-9 cursor-pointer items-center rounded-full border px-3.5 text-sm font-medium transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ocean/30 ${
                    on ? "border-ocean bg-ocean text-white" : "border-neutral-200 text-neutral-700 hover:bg-neutral-100"
                  }`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={on}
                    onChange={() => setAmenities((list) => (on ? list.filter((x) => x !== a) : [...list, a]))}
                  />
                  {a}
                </label>
              );
            })}
          </div>
        </fieldset>

        {errors.form && (
          <p role="alert" className="rounded-2xl bg-red-50 px-4 py-3 text-sm text-danger">
            {errors.form}
          </p>
        )}

        <button type="button" onClick={submit} disabled={busy} className={btn.primaryLg}>
          {busy && <Loader2 className="animate-spin" aria-hidden="true" />}
          Add room
        </button>
      </div>
    </Modal>
  );
}
