"use client";

import type { RoomSlug } from "@/content/room-facts";
import { pickRoom } from "@/lib/pick-room";

export function ReserveLink({ slug, name, className = "text-link" }: { slug: RoomSlug; name: string; className?: string }) {
  return <a href="#reserve" aria-label={`Reserve ${name}`} onClick={() => pickRoom(slug)} className={className}>Reserve</a>;
}
