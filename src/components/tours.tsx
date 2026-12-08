"use client";

import dynamic from "next/dynamic";
import { createContext, useContext, useState } from "react";
import type { RoomSlug } from "@/content/room-facts";
import type { Tour } from "@/content/tours";

export type TourRoom = { slug: RoomSlug; name: string; line: string; tour: Tour };

// Loaded only when someone opens a tour, so it never slows the page down.
const TourViewer = dynamic(() => import("./tour-viewer").then((m) => m.TourViewer), { ssr: false });

const OpenTour = createContext<(slug: RoomSlug) => void>(() => {});

/** Holds the one 360 viewer a page needs. */
export function TourProvider({ rooms, reserveHref, children }: { rooms: TourRoom[]; reserveHref: string; children: React.ReactNode }) {
  const [openSlug, setOpenSlug] = useState<RoomSlug | null>(null);
  return (
    <OpenTour.Provider value={setOpenSlug}>
      {children}
      {openSlug && <TourViewer rooms={rooms} startSlug={openSlug} reserveHref={reserveHref} onClose={() => setOpenSlug(null)} />}
    </OpenTour.Provider>
  );
}

export function TourButton({ slug, className, children }: { slug: RoomSlug; className?: string; children: React.ReactNode }) {
  const open = useContext(OpenTour);
  return <button type="button" aria-haspopup="dialog" className={className} onClick={() => open(slug)}>{children}</button>;
}
