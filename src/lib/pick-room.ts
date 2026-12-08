import type { RoomSlug } from "@/content/room-facts";

/** Lets a room card tell the booking form which room was chosen. */
export const PICK_ROOM = "hoc:pick-room";
export const pickRoom = (slug: RoomSlug) =>
  window.dispatchEvent(new CustomEvent<RoomSlug>(PICK_ROOM, { detail: slug }));
