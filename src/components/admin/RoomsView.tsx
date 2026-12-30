"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BedDouble, Plus } from "lucide-react";
import EmptyState from "@/components/dashboard/EmptyState";
import PageHeader from "@/components/dashboard/PageHeader";
import { btn, panel, tab, tabStrip } from "@/components/dashboard/ui";
import type { AdminBed, AdminRoom } from "@/lib/domain/admin";
import { formatCedis } from "@/lib/format";
import AddRoomDialog from "./AddRoomDialog";
import { useAdmin } from "./AdminStore";
import { RoomsSkeleton } from "./Skeletons";
import { ActionButton, bedStateInfo } from "./ui";

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-neutral-600" aria-label="Bed key">
      {(Object.keys(bedStateInfo) as (keyof typeof bedStateInfo)[]).map((k) => (
        <li key={k} className="flex items-center gap-2">
          <span className={`h-3 w-3 rounded ${bedStateInfo[k].swatch}`} aria-hidden="true" />
          {bedStateInfo[k].label}
        </li>
      ))}
    </ul>
  );
}

function BedRow({ room, bed }: { room: AdminRoom; bed: AdminBed }) {
  const { setBedService } = useAdmin();
  const info = bedStateInfo[bed.state];
  return (
    <li className="flex min-h-12 items-center gap-3 py-2">
      <span className={`h-7 w-7 shrink-0 rounded-lg ${info.swatch}`} aria-hidden="true" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium">{bed.label}</span>
        <span className="block truncate text-xs text-neutral-500">
          {bed.occupant ? (
            <>
              {bed.state === "held" ? "Held for " : ""}
              <Link href={`/admin/students/${encodeURIComponent(bed.occupant.id)}`} className="text-ocean hover:underline">
                {bed.occupant.name}
              </Link>
            </>
          ) : (
            info.label
          )}
        </span>
      </span>
      {bed.state === "free" && (
        <ActionButton
          onRun={() => setBedService(room.id, bed.id, false)}
          className={`${btn.ghost} h-8 px-2.5 text-xs`}
          label={`Take room ${room.id} ${bed.label} out of service`}
        >
          Take out of service
        </ActionButton>
      )}
      {bed.state === "out_of_service" && (
        <ActionButton
          onRun={() => setBedService(room.id, bed.id, true)}
          className={`${btn.secondary} h-8 px-3 text-xs`}
          label={`Put room ${room.id} ${bed.label} back in service`}
        >
          Put back
        </ActionButton>
      )}
    </li>
  );
}

function RoomCard({ room }: { room: AdminRoom }) {
  const free = room.beds.filter((b) => b.state === "free").length;
  return (
    <article className={`${panel} flex flex-col p-5`} aria-labelledby={`room-${room.id}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 id={`room-${room.id}`} className="text-base font-semibold tracking-[-0.01em]">
            Room {room.id}
          </h3>
          <p className="mt-0.5 text-sm text-neutral-500">
            {room.type}, {room.floor.toLowerCase()}
          </p>
        </div>
        <p className="text-right text-sm font-medium tabular-nums">
          {formatCedis(room.pricePerSemester)}
          <span className="block text-xs font-normal text-neutral-500">per semester</span>
        </p>
      </div>
      {/* At-a-glance strip: one block per bed */}
      <div className="mt-4 flex gap-1.5" aria-hidden="true">
        {room.beds.map((b) => (
          <span key={b.id} className={`h-2 flex-1 rounded-full ${bedStateInfo[b.state].swatch}`} />
        ))}
      </div>
      <p className="mt-2 text-xs text-neutral-500">
        {free === 0 ? "No free beds" : `${free} free ${free === 1 ? "bed" : "beds"}`}
        {room.amenities.length > 0 && `, ${room.amenities.join(", ").toLowerCase()}`}
      </p>
      <ul className="mt-3 divide-y divide-neutral-100 border-t border-neutral-100">
        {room.beds.map((bed) => (
          <BedRow key={bed.id} room={room} bed={bed} />
        ))}
      </ul>
    </article>
  );
}

export default function RoomsView() {
  const { data } = useAdmin();
  const [block, setBlock] = useState<string>("all");
  const [adding, setAdding] = useState(false);

  const blocks = useMemo(() => [...new Set(data?.rooms.map((r) => r.block) ?? [])].sort(), [data]);
  const rooms = data?.rooms.filter((r) => block === "all" || r.block === block) ?? [];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Rooms"
        description="Every bed in the hall, who's in it, and which are free to book."
        actions={
          <button type="button" onClick={() => setAdding(true)} className={btn.primary} disabled={!data}>
            <Plus aria-hidden="true" />
            Add room
          </button>
        }
      />

      {!data ? (
        <RoomsSkeleton />
      ) : (
        <>
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div role="tablist" aria-label="Block" className={`${tabStrip} w-fit`}>
              {["all", ...blocks].map((b) => (
                <button
                  key={b}
                  type="button"
                  role="tab"
                  aria-selected={block === b}
                  onClick={() => setBlock(b)}
                  className={tab(block === b)}
                >
                  {b === "all" ? "All blocks" : `Block ${b}`}
                </button>
              ))}
            </div>
            <Legend />
          </div>

          {rooms.length === 0 ? (
            <EmptyState icon={BedDouble} title="No rooms yet" text="Add the first room to start taking bookings." />
          ) : (
            <div className="grid items-start gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rooms.map((r) => (
                <RoomCard key={r.id} room={r} />
              ))}
            </div>
          )}
        </>
      )}

      <AddRoomDialog open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}
