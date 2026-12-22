/**
 * How the landing page shows a room. The rooms themselves come from the API
 * (`publicApi().listRooms()`), the same data the dashboard and office use, so
 * prices and free beds always agree across the app.
 */

import type { Amenity, RoomListing, RoomType } from "@/lib/domain/types";
import { pesewasToCedis } from "@/lib/format";

export type { Amenity, RoomType };

export type Room = {
  id: string;
  block: string;
  type: RoomType;
  amenities: Amenity[];
  /** GH₵ per bed, per semester. */
  price: number;
  freeBeds: number;
  totalBeds: number;
  badge?: "Few left" | "Full";
  icon: "bed" | "sofa" | "snow" | "double";
  /** Tailwind gradient behind the photo while it loads, or instead of it. */
  tint: string;
  /** Unsplash image id on images.unsplash.com (free under the Unsplash License). */
  photo?: string;
  photoAlt?: string;
};

const tints = ["from-ice to-white", "from-sky to-cornflower/60", "from-cornflower/70 to-sky", "from-mist to-ice"];

/** Turn an API room into what the landing cards need. */
export function toRoom(listing: RoomListing, index: number): Room {
  const freeBeds = listing.beds.filter((b) => b.available).length;
  const icon = listing.amenities.includes("Air-conditioned")
    ? "snow"
    : listing.type === "Single"
      ? "sofa"
      : listing.type === "4-in-a-room"
        ? "double"
        : "bed";
  return {
    id: listing.id,
    block: listing.block,
    type: listing.type,
    amenities: listing.amenities,
    price: pesewasToCedis(listing.pricePerSemester),
    freeBeds,
    totalBeds: listing.beds.length,
    badge: freeBeds === 0 ? "Full" : freeBeds === 1 && listing.beds.length > 1 ? "Few left" : undefined,
    icon,
    tint: tints[index % tints.length],
    photo: listing.photo,
    photoAlt: listing.photoAlt,
  };
}

export function freeBedsText(room: Room): string {
  if (room.freeBeds === 0) return "No beds free";
  if (room.totalBeds === 1) return "Free";
  return `${room.freeBeds} of ${room.totalBeds} beds free`;
}

export function cedis(n: number) {
  return "GH₵ " + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
