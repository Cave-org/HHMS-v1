"use client";

import { BedDouble, CalendarDays } from "lucide-react";
import Photo from "@/components/landing/Photo";
import { unsplash } from "@/components/landing/unsplash";
import { room } from "./data";
import { panel } from "./ui";

export default function RoomCard() {
  return (
    <section
      id="room"
      aria-labelledby="room-title"
      className={`${panel} scroll-mt-20 overflow-hidden`}
    >
      <div className="grid h-full sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <div className="relative m-2 flex min-h-[200px] items-center justify-center overflow-hidden rounded-[18px] bg-neutral-100 sm:mr-0">
          <BedDouble size={36} className="text-neutral-400" aria-hidden="true" />
          <Photo
            src={unsplash(room.photo, 800)}
            alt={`Room ${room.id}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
        </div>

        <div className="flex flex-col p-5">
          <p className="text-sm text-neutral-500">Your room</p>
          <h2 id="room-title" className="mt-0.5 text-2xl font-semibold tracking-[-0.03em]">
            Room {room.id}
          </h2>
          <p className="text-sm text-neutral-500">
            Block {room.block}, {room.floor.toLowerCase()}
          </p>

          <ul className="mt-4 flex flex-wrap gap-1.5">
            {[room.type, ...room.amenities].map((a) => (
              <li
                key={a}
                className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-900"
              >
                {a}
              </li>
            ))}
          </ul>

          <div className="mt-auto pt-5">
            <div className="flex items-center gap-3 rounded-2xl border border-neutral-200 p-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-neutral-950">
                {room.roommate.initials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{room.roommate.name}</p>
                <p className="truncate text-xs text-neutral-500">{room.roommate.programme}</p>
              </div>
              <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-600">
                Roommate
              </span>
            </div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-neutral-500">
              <CalendarDays size={14} aria-hidden="true" />
              Living here since {room.since}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
