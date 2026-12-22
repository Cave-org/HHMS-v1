"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { publicApi } from "@/lib/api";
import { toRoom, type Room, type RoomType } from "./rooms-data";

export type Search = {
  block: "Any" | string;
  type: "Any" | RoomType;
  budget: number | null; // max GH₵ per semester
};

export const emptySearch: Search = { block: "Any", type: "Any", budget: null };

type Ctx = {
  search: Search;
  setSearch: (s: Search) => void;
  /** Null while loading. */
  rooms: Room[] | null;
  roomsFailed: boolean;
  retryRooms: () => void;
};

const RoomSearchContext = createContext<Ctx | null>(null);

/** Search filters and the room list, shared by the hero search bar and the rooms section. */
export function RoomSearchProvider({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState<Search>(emptySearch);
  const [rooms, setRooms] = useState<Room[] | null>(null);
  const [roomsFailed, setRoomsFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    publicApi()
      .listRooms()
      .then((list) => {
        if (!live) return;
        setRooms(list.map(toRoom));
        setRoomsFailed(false);
      })
      .catch(() => {
        if (live) setRoomsFailed(true);
      });
    return () => {
      live = false;
    };
  }, [attempt]);

  const retryRooms = useCallback(() => {
    setRoomsFailed(false);
    setRooms(null);
    setAttempt((n) => n + 1);
  }, []);

  return (
    <RoomSearchContext.Provider value={{ search, setSearch, rooms, roomsFailed, retryRooms }}>
      {children}
    </RoomSearchContext.Provider>
  );
}

export function useRoomSearch() {
  const ctx = useContext(RoomSearchContext);
  if (!ctx) throw new Error("useRoomSearch must be used inside RoomSearchProvider");
  return ctx;
}

/** Rooms that fit the search. */
export function matchSearch(rooms: Room[], s: Search): Room[] {
  return rooms.filter(
    (r) =>
      (s.block === "Any" || r.block === s.block) &&
      (s.type === "Any" || r.type === s.type) &&
      (s.budget === null || r.price <= s.budget),
  );
}
