"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import type { RoomType } from "./rooms-data";

export type Search = {
  block: "Any" | "A" | "B" | "C" | "D";
  type: "Any" | RoomType;
  budget: number | null; // max GH₵ per semester
};

export const emptySearch: Search = { block: "Any", type: "Any", budget: null };

type Ctx = {
  search: Search;
  setSearch: (s: Search) => void;
};

const RoomSearchContext = createContext<Ctx | null>(null);

export function RoomSearchProvider({ children }: { children: ReactNode }) {
  const [search, setSearch] = useState<Search>(emptySearch);
  return (
    <RoomSearchContext.Provider value={{ search, setSearch }}>
      {children}
    </RoomSearchContext.Provider>
  );
}

export function useRoomSearch() {
  const ctx = useContext(RoomSearchContext);
  if (!ctx) throw new Error("useRoomSearch must be used inside RoomSearchProvider");
  return ctx;
}
