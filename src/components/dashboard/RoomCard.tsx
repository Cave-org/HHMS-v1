"use client";

import Link from "next/link";
import { ArrowRight, BedDouble, CalendarDays } from "lucide-react";
import Photo from "@/components/landing/Photo";
import { unsplash } from "@/components/landing/unsplash";
import { formatDate, initials } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import { RoomCardSkeleton } from "./Skeletons";
import { panel, textLink } from "./ui";

/** Room summary on the Overview. Render only when the student has a room. */
export default function RoomCard() {
  const { data } = useDashboard();
  if (!data) return <RoomCardSkeleton />;
  const room = data.room;
  if (!room) return null;
  const roommate = room.roommates[0];

  return (
    <section aria-labelledby="room-title" className={`${panel} overflow-hidden`}>
      <div className="grid h-full sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="relative m-2.5 flex min-h-[220px] items-center justify-center overflow-hidden rounded-[18px] bg-aqua/25 sm:mr-0">
          <BedDouble size={36} className="text-ocean/40" aria-hidden="true" />
          {room.photo && (
            <Photo
              src={unsplash(room.photo, 800)}
              alt={`Room ${room.roomId}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </div>

        <div className="flex flex-col p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-neutral-500">Your room</p>
              <h2 id="room-title" className="mt-1 text-2xl font-semibold tracking-[-0.03em]">
                Room {room.roomId}
              </h2>
              <p className="mt-0.5 text-sm text-neutral-500">
                Block {room.block}, {room.floor.toLowerCase()}
              </p>
            </div>
            <Link href="/dashboard/room" className={`${textLink} -mr-2 -mt-1`}>
              Details
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>

          <ul className="mt-5 flex flex-wrap gap-2">
            {[room.type, ...room.amenities].map((a) => (
              <li key={a} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800">
                {a}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-6">
            {roommate ? (
              <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-aqua/50 text-xs font-semibold text-ocean-ink">
                  {initials(roommate.name)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{roommate.name}</p>
                  <p className="truncate text-xs text-neutral-500">{roommate.programme}</p>
                </div>
                <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-[11px] font-medium text-neutral-600">
                  Roommate
                </span>
              </div>
            ) : (
              <p className="rounded-2xl border border-dashed border-neutral-200 p-3.5 text-sm text-neutral-500">
                No roommate assigned yet.
              </p>
            )}
            <p className="mt-4 flex items-center gap-2 text-xs text-neutral-500">
              <CalendarDays size={14} aria-hidden="true" />
              Living here since {formatDate(room.since)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
