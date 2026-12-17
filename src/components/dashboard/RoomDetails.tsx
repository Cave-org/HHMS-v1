"use client";

import Link from "next/link";
import { ArrowRight, BedDouble, Check, Clock, Mail, Phone, Wrench } from "lucide-react";
import Photo from "@/components/landing/Photo";
import { unsplash } from "@/components/landing/unsplash";
import type { HallInfo, RoomAssignment } from "@/lib/domain/types";
import { formatDate, initials } from "@/lib/format";
import { useDashboard } from "./DashboardStore";
import EmptyState from "./EmptyState";
import { PanelHeader } from "./PageHeader";
import { RoomDetailsSkeleton } from "./Skeletons";
import { btn, panel, textLink } from "./ui";

/** The My room page. Shows the room, or what the student needs to do to get one. */
export default function RoomDetails() {
  const { data, permissions, openPay } = useDashboard();
  if (!data) return <RoomDetailsSkeleton />;
  const { room, booking, student, hall } = data;

  if (!room) {
    if (booking?.status === "awaiting_payment") {
      return (
        <EmptyState
          icon={BedDouble}
          title={`${booking.bedLabel} in room ${booking.roomId} is on hold for you`}
          text={`Pay your deposit by ${formatDate(booking.holdUntil)} to confirm it. Your room details will show here once it's confirmed.`}
          action={
            <button type="button" onClick={openPay} className={btn.primary}>
              Pay deposit
            </button>
          }
        />
      );
    }
    return (
      <EmptyState
        icon={BedDouble}
        title="You don't have a room yet"
        text={
          student.status === "approved"
            ? "Choose a room and bed for this semester. We'll hold it for 3 days while you pay the deposit."
            : "You can book a room as soon as the hall office approves your account."
        }
        action={
          permissions.canBook ? (
            <Link href="/dashboard/book" className={btn.primary}>
              Book a room
            </Link>
          ) : undefined
        }
      />
    );
  }

  return <AssignedRoom room={room} hall={hall} openRequests={data.requests.filter((r) => r.status === "open" || r.status === "in_progress").length} />;
}

function AssignedRoom({ room, hall, openRequests }: { room: RoomAssignment; hall: HallInfo; openRequests: number }) {
  const { openReport } = useDashboard();
  const facts = [
    { label: "Block", value: `Block ${room.block}` },
    { label: "Floor", value: room.floor },
    { label: "Room type", value: room.type },
    { label: "Your bed", value: room.bedLabel },
    { label: "Key number", value: room.keyNumber },
    { label: "Stay", value: `${formatDate(room.since)} to ${formatDate(room.moveOut)}` },
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <section aria-labelledby="room-facts" className={`${panel} overflow-hidden`}>
          <div className="relative m-2.5 flex aspect-[16/8] items-center justify-center overflow-hidden rounded-[18px] bg-aqua/25">
            <BedDouble size={40} className="text-ocean/40" aria-hidden="true" />
            {room.photo && (
              <Photo
                src={unsplash(room.photo, 1400)}
                alt={`Room ${room.roomId}`}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>
          <div className="p-6 pt-4">
            <h2 id="room-facts" className="sr-only">
              Room details
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label}>
                  <dt className="text-xs text-neutral-500">{f.label}</dt>
                  <dd className="mt-1 text-sm font-medium">{f.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 border-t border-neutral-100 pt-6">
              <p className="text-xs text-neutral-500">In your room</p>
              <ul className="mt-3 flex flex-wrap gap-2">
                {room.amenities.map((a) => (
                  <li key={a} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800">
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <div className="grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="facilities-title" className={`${panel} p-6`}>
            <PanelHeader id="facilities-title" title="Hall facilities" subtitle={`Shared with everyone in Block ${room.block}.`} />
            <ul className="mt-5 space-y-3.5">
              {hall.facilities.map((f) => (
                <li key={f} className="flex gap-3 text-sm text-neutral-700">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint text-emerald-700">
                    <Check size={12} aria-hidden="true" />
                  </span>
                  {f}
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="rules-title" className={`${panel} p-6`}>
            <PanelHeader id="rules-title" title="House rules" subtitle="Keeping the hall calm for everyone." />
            <ul className="mt-5 space-y-3.5">
              {hall.rules.map((r) => (
                <li key={r} className="flex gap-3 text-sm leading-relaxed text-neutral-700">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ocean-2" aria-hidden="true" />
                  {r}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <div className="space-y-6">
        <section aria-labelledby="roommate-title" className={`${panel} p-6`}>
          <PanelHeader id="roommate-title" title={room.roommates.length > 1 ? "Roommates" : "Roommate"} />
          {room.roommates.length === 0 ? (
            <p className="mt-4 text-sm text-neutral-500">No roommate assigned yet.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {room.roommates.map((m) => (
                <li key={m.name} className="flex items-center gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-aqua/50 text-sm font-semibold text-ocean-ink">
                    {initials(m.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium">{m.name}</p>
                    <p className="mt-0.5 text-sm text-neutral-500">{m.programme}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="room-issues" className={`${panel} p-6`}>
          <PanelHeader
            id="room-issues"
            title="Something wrong?"
            subtitle={
              openRequests
                ? `${openRequests} request${openRequests > 1 ? "s" : ""} being handled for this room.`
                : "No open requests for this room."
            }
          />
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" onClick={openReport} className={btn.primary}>
              <Wrench aria-hidden="true" />
              Report a problem
            </button>
            <Link href="/dashboard/requests" className={btn.secondary}>
              See requests
            </Link>
          </div>
        </section>

        <section aria-labelledby="office-title" className="rounded-3xl bg-mint p-6">
          <PanelHeader id="office-title" title={hall.office.name} subtitle={`Warden: ${hall.office.warden}`} />
          <ul className="mt-5 space-y-3.5 text-sm text-neutral-800">
            <li className="flex items-center gap-3">
              <Phone size={16} className="text-emerald-700" aria-hidden="true" />
              <a href={`tel:${hall.office.phone.replace(/\s/g, "")}`} className="hover:underline">
                {hall.office.phone}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-emerald-700" aria-hidden="true" />
              <a href={`mailto:${hall.office.email}`} className="hover:underline">
                {hall.office.email}
              </a>
            </li>
            <li className="flex items-center gap-3">
              <Clock size={16} className="text-emerald-700" aria-hidden="true" />
              {hall.office.hours}
            </li>
          </ul>
          <Link href="/dashboard/notices" className={`${textLink} -ml-2.5 mt-5`}>
            Read hall notices
            <ArrowRight aria-hidden="true" />
          </Link>
        </section>
      </div>
    </div>
  );
}
