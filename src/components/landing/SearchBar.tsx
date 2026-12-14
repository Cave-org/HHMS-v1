"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Building2, BedDouble, Wallet, ChevronDown, Search as SearchIcon } from "lucide-react";
import { useRoomSearch, type Search } from "./RoomSearch";
import { rooms } from "./rooms-data";

function countMatches(s: Search) {
  return rooms.filter(
    (r) =>
      (s.block === "Any" || r.block === s.block) &&
      (s.type === "Any" || r.type === s.type) &&
      (s.budget === null || r.price <= s.budget),
  ).length;
}

function Field({
  icon,
  label,
  isSet,
  divider = false,
  children,
}: {
  icon: ReactNode;
  label: string;
  isSet: boolean;
  divider?: boolean;
  children: ReactNode;
}) {
  return (
    <label
      className={`group/field relative flex cursor-pointer items-center gap-3.5 rounded-xl px-4 py-3 transition-colors hover:bg-mist focus-within:bg-sky ${
        divider
          ? "sm:before:absolute sm:before:-left-0.5 sm:before:top-4 sm:before:bottom-4 sm:before:w-px sm:before:bg-line"
          : ""
      }`}
    >
      <span
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${
          isSet ? "bg-brand text-white" : "bg-sky text-brand group-hover/field:bg-ice"
        }`}
        aria-hidden="true"
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-medium text-muted">{label}</span>
        <span className="relative block">
          {children}
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-faded transition-transform group-focus-within/field:rotate-180"
            aria-hidden="true"
          />
        </span>
      </span>
    </label>
  );
}

const selectClass = (isSet: boolean) =>
  `w-full cursor-pointer appearance-none truncate bg-transparent pr-6 text-[15px] outline-none ${
    isSet ? "font-semibold text-ink" : "text-muted"
  }`;

export default function SearchBar() {
  const { search, setSearch } = useRoomSearch();
  const [draft, setDraft] = useState<Search>(search);

  // Follow the shared search when it changes elsewhere (e.g. "Clear filters")
  const [lastSearch, setLastSearch] = useState<Search>(search);
  if (search !== lastSearch) {
    setLastSearch(search);
    setDraft(search);
  }

  const matches = countMatches(draft);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSearch(draft);
    document.getElementById("rooms")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <form
      onSubmit={onSubmit}
      role="search"
      aria-label="Search rooms"
      className="relative mx-auto mt-10 w-full max-w-4xl"
    >
      {/* Soft blue glow behind the card */}
      <div
        aria-hidden="true"
        className="absolute -inset-x-6 -bottom-6 top-6 -z-10 rounded-[32px] bg-brand/15 blur-2xl"
      />

      <div className="grid grid-cols-1 gap-1 rounded-2xl border border-line bg-white p-2 shadow-[0_24px_50px_-28px_rgba(11,42,107,0.45)] sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-center sm:gap-1.5">
        <Field icon={<Building2 size={20} />} label="Block" isSet={draft.block !== "Any"}>
          <select
            className={selectClass(draft.block !== "Any")}
            value={draft.block}
            onChange={(e) => setDraft({ ...draft, block: e.target.value as Search["block"] })}
          >
            <option value="Any">Any block</option>
            <option value="A">Block A</option>
            <option value="B">Block B</option>
            <option value="C">Block C</option>
            <option value="D">Block D</option>
          </select>
        </Field>

        <Field
          icon={<BedDouble size={20} />}
          label="Room type"
          isSet={draft.type !== "Any"}
          divider
        >
          <select
            className={selectClass(draft.type !== "Any")}
            value={draft.type}
            onChange={(e) => setDraft({ ...draft, type: e.target.value as Search["type"] })}
          >
            <option value="Any">Any type</option>
            <option value="Single">Single</option>
            <option value="2-in-a-room">2-in-a-room</option>
            <option value="4-in-a-room">4-in-a-room</option>
          </select>
        </Field>

        <Field
          icon={<Wallet size={20} />}
          label="Budget per semester"
          isSet={draft.budget !== null}
          divider
        >
          <select
            className={selectClass(draft.budget !== null)}
            value={draft.budget ?? ""}
            onChange={(e) =>
              setDraft({ ...draft, budget: e.target.value ? Number(e.target.value) : null })
            }
          >
            <option value="">Any budget</option>
            <option value="3000">Up to GH₵ 3,000</option>
            <option value="5000">Up to GH₵ 5,000</option>
            <option value="7000">Up to GH₵ 7,000</option>
          </select>
        </Field>

        <button
          type="submit"
          className="group/btn flex items-center justify-center gap-2.5 rounded-xl bg-brand px-6 py-4 text-[15px] font-medium text-white shadow-[0_12px_28px_-12px_rgba(31,79,209,0.95)] transition-all hover:-translate-y-0.5 hover:bg-brand-deep active:translate-y-0 sm:ml-1"
        >
          <SearchIcon size={18} aria-hidden="true" />
          <span>
            {matches === 0 ? "Search" : `Show ${matches} ${matches === 1 ? "room" : "rooms"}`}
          </span>
        </button>
      </div>

      <p className="sr-only" aria-live="polite">
        {matches} {matches === 1 ? "room matches" : "rooms match"} your choices.
      </p>
    </form>
  );
}
