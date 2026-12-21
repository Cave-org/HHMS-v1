"use client";

import { useState } from "react";
import { BedSingle, BedDouble, Sofa, Snowflake, Heart, RotateCw } from "lucide-react";
import { RoomGridSkeleton } from "@/components/ui/Skeleton";
import { cedis, freeBedsText, type Room } from "./rooms-data";
import { useRoomSearch, emptySearch, matchSearch } from "./RoomSearch";
import Photo from "./Photo";
import { unsplash } from "./unsplash";
import RoomDialog from "./RoomDialog";

const chips = [
  "All rooms",
  "Single",
  "2-in-a-room",
  "4-in-a-room",
  "Ensuite",
  "With balcony",
  "Air-conditioned",
] as const;
type Chip = (typeof chips)[number];

const icons = { bed: BedSingle, double: BedDouble, sofa: Sofa, snow: Snowflake };

function matchesChip(room: Room, chip: Chip) {
  if (chip === "All rooms") return true;
  if (chip === "Single" || chip === "2-in-a-room" || chip === "4-in-a-room") {
    return room.type === chip;
  }
  return room.amenities.includes(chip);
}

function RoomCard({ room, onOpen }: { room: Room; onOpen: () => void }) {
  const [saved, setSaved] = useState(false);
  const Icon = icons[room.icon];
  const details = [room.type, ...room.amenities].join(", ");

  return (
    <article className="group relative">
      <button
        type="button"
        onClick={onOpen}
        className="block w-full rounded-3xl text-left sm:rounded-3xl"
        aria-label={`View room ${room.id}, Block ${room.block}, ${cedis(room.price)} a semester`}
      >
        <div
          className={`relative flex aspect-[4/5] items-center justify-center overflow-hidden rounded-3xl bg-linear-to-b sm:rounded-3xl ${room.tint}`}
        >
          <Icon size={40} strokeWidth={1.6} className="text-brand" aria-hidden="true" />
          {room.photo && (
            <Photo
              src={unsplash(room.photo, 700)}
              alt=""
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
            />
          )}
          {room.badge && (
            <span className="absolute left-2.5 top-2.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-medium text-ink sm:left-4 sm:top-4 sm:px-3 sm:text-xs">
              {room.badge}
            </span>
          )}
          <span className="absolute inset-x-4 bottom-4 hidden translate-y-2 sm:block rounded-full bg-white/95 py-2.5 text-center text-sm font-medium text-ink opacity-0 shadow-[0_0_0_1px_rgb(23_23_23/0.05),0_8px_24px_-12px_rgb(0_0_0/0.18)] backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100">
            View room
          </span>
        </div>
        <div className="mt-3 flex items-start justify-between gap-2 px-1">
          <div>
            <h3 className="text-sm font-medium text-ink">
              Room {room.id}, Block {room.block}
            </h3>
            <p className="text-sm text-muted">{details}</p>
            <p className="mt-1 text-sm text-ink">
              <span className="font-semibold">{cedis(room.price)}</span>
              <span className="text-muted"> a semester</span>
            </p>
          </div>
          <span className={`shrink-0 text-xs ${room.freeBeds === 0 ? "text-muted" : "font-medium text-brand"}`}>
            {freeBedsText(room)}
          </span>
        </div>
      </button>

      <button
        type="button"
        onClick={() => setSaved((v) => !v)}
        aria-pressed={saved}
        aria-label={saved ? `Remove room ${room.id} from saved` : `Save room ${room.id}`}
        className="absolute right-2.5 top-2.5 z-10 rounded-full bg-white/90 p-2 sm:right-4 sm:top-4 backdrop-blur transition-transform hover:scale-110 active:scale-95"
      >
        <Heart
          size={17}
          className={`transition-colors ${saved ? "fill-brand text-brand" : "text-ink/70"}`}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}

export default function Rooms() {
  const [chip, setChip] = useState<Chip>("All rooms");
  // The last room opened, with a key that changes on every open request
  const [open, setOpen] = useState<{ room: Room; key: number } | null>(null);
  const { search, setSearch, rooms, roomsFailed, retryRooms } = useRoomSearch();

  const searching =
    search.block !== "Any" || search.type !== "Any" || search.budget !== null;

  const all = rooms ?? [];
  const visible = matchSearch(all, search).filter((r) => matchesChip(r, chip));

  function clearAll() {
    setChip("All rooms");
    setSearch(emptySearch);
  }

  return (
    <section id="rooms" className="mx-auto max-w-7xl px-5 pb-24 pt-20 sm:px-8 sm:pt-28">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-3xl text-ink sm:text-4xl font-semibold tracking-[-0.04em]">
            Rooms open for next semester
          </h2>
          <p className="mt-2 text-muted" aria-live="polite">
            {!rooms
              ? roomsFailed
                ? "We couldn't load the rooms just now."
                : "Loading rooms…"
              : visible.length === all.length
                ? `${all.length} rooms. Tap a room to see what's included.`
                : `Showing ${visible.length} of ${all.length} rooms.`}
          </p>
        </div>
        {(searching || chip !== "All rooms") && (
          <button
            type="button"
            onClick={clearAll}
            className="self-start text-sm font-medium text-brand underline-offset-4 hover:underline sm:self-auto"
          >
            Clear filters
          </button>
        )}
      </div>

      <div
        className="no-scrollbar -mx-5 mt-8 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0"
        role="group"
        aria-label="Filter rooms"
      >
        {chips.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => setChip(c)}
            aria-pressed={chip === c}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm transition-colors duration-200 ${
              chip === c
                ? "border-brand-deep bg-brand-deep text-white"
                : "border-line bg-white text-ink hover:border-brand hover:text-brand"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {!rooms ? (
        roomsFailed ? (
          <div className="mt-8 rounded-3xl border border-dashed border-line bg-mist px-6 py-16 text-center">
            <p className="font-serif text-2xl font-semibold tracking-[-0.02em] text-ink">Rooms didn&apos;t load</p>
            <p className="mt-2 text-sm text-muted">Check your connection and try again.</p>
            <button
              type="button"
              onClick={retryRooms}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-deep"
            >
              <RotateCw size={15} aria-hidden="true" />
              Try again
            </button>
          </div>
        ) : (
          <div className="mt-8">
            <RoomGridSkeleton />
          </div>
        )
      ) : visible.length > 0 ? (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 lg:grid-cols-4">
          {visible.map((r) => (
            <RoomCard key={r.id} room={r} onOpen={() => setOpen({ room: r, key: Date.now() })} />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-3xl border border-dashed border-line bg-mist px-6 py-16 text-center">
          <p className="font-serif text-2xl text-ink font-semibold tracking-[-0.02em]">No rooms match these filters</p>
          <p className="mt-2 text-sm text-muted">
            Try another block or a higher budget, or see every room.
          </p>
          <button
            type="button"
            onClick={clearAll}
            className="mt-6 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-deep"
          >
            Show all rooms
          </button>
        </div>
      )}

      <RoomDialog room={open?.room ?? null} openKey={open?.key ?? 0} />
    </section>
  );
}
