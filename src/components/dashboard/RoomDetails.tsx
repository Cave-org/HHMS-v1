"use client";

import Link from "next/link";
import { ArrowRight, BedDouble, Check, Clock, Mail, Phone, Wrench } from "lucide-react";
import Photo from "@/components/landing/Photo";
import { unsplash } from "@/components/landing/unsplash";
import { useDashboard } from "./DashboardStore";
import { office, room } from "./data";
import { PanelHeader } from "./PageHeader";
import { btn, panel, textLink } from "./ui";
import { RoomDetailsSkeleton } from "./Skeletons";

const facts = [
  { label: "Block", value: `Block ${room.block}` },
  { label: "Floor", value: room.floor },
  { label: "Room type", value: room.type },
  { label: "Your bed", value: room.bed },
  { label: "Key number", value: room.keyNumber },
  { label: "Stay", value: `${room.since} to ${room.moveOut}` },
];

export default function RoomDetails() {
  const { ready, openReport, requests } = useDashboard();
  const active = requests.filter((r) => r.status !== "resolved");
  if (!ready) return <RoomDetailsSkeleton />;

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        {/* Photo and key facts */}
        <section aria-labelledby="room-facts" className={`${panel} overflow-hidden`}>
          <div className="relative m-2.5 flex aspect-[16/8] items-center justify-center overflow-hidden rounded-[18px] bg-aqua/25">
            <BedDouble size={40} className="text-ocean/40" aria-hidden="true" />
            <Photo
              src={unsplash(room.photo, 1400)}
              alt={`Room ${room.id}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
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

        {/* Facilities and rules */}
        <div className="grid gap-6 sm:grid-cols-2">
          <section aria-labelledby="facilities-title" className={`${panel} p-6`}>
            <PanelHeader id="facilities-title" title="Hall facilities" subtitle="Shared with everyone in Block A." />
            <ul className="mt-5 space-y-3.5">
              {room.facilities.map((f) => (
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
              {room.rules.map((r) => (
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
        {/* Roommate */}
        <section aria-labelledby="roommate-title" className={`${panel} p-6`}>
          <PanelHeader id="roommate-title" title="Roommate" />
          <div className="mt-5 flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-aqua/50 text-sm font-semibold text-ocean-ink">
              {room.roommate.initials}
            </span>
            <div className="min-w-0">
              <p className="font-medium">{room.roommate.name}</p>
              <p className="mt-0.5 text-sm text-neutral-500">{room.roommate.programme}</p>
            </div>
          </div>
        </section>

        {/* Problems in the room */}
        <section aria-labelledby="room-issues" className={`${panel} p-6`}>
          <PanelHeader
            id="room-issues"
            title="Something wrong?"
            subtitle={
              active.length
                ? `${active.length} request${active.length > 1 ? "s" : ""} being handled for this room.`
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

        {/* Hall office */}
        <section aria-labelledby="office-title" className="rounded-3xl bg-mint p-6">
          <PanelHeader id="office-title" title={office.name} subtitle={`Warden: ${office.warden}`} />
          <ul className="mt-5 space-y-3.5 text-sm text-neutral-800">
            <li className="flex items-center gap-3">
              <Phone size={16} className="text-emerald-700" aria-hidden="true" />
              {office.phone}
            </li>
            <li className="flex items-center gap-3">
              <Mail size={16} className="text-emerald-700" aria-hidden="true" />
              {office.email}
            </li>
            <li className="flex items-center gap-3">
              <Clock size={16} className="text-emerald-700" aria-hidden="true" />
              {office.hours}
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
