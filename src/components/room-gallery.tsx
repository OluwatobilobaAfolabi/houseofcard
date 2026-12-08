"use client";

import Image from "next/image";
import { useState } from "react";
import type { Photo } from "@/content/rooms";

const TILES = 6;

/** Upright photos are shown whole in the wide frame, instead of being cut down to a thin strip. */
const upright = (photo: Photo) => photo.src.height > photo.src.width;

/** One large photo, with small tiles underneath that choose which photo it shows. */
export function RoomGallery({ name, photos, children }: { name: string; photos: Photo[]; children?: React.ReactNode }) {
  const [shown, setShown] = useState(0);
  const tiles = photos.slice(0, TILES);

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-[4px] bg-card md:aspect-21/9">
        {/* Every large photo is in place already, so switching is instant. Only the chosen one is visible. */}
        {tiles.map((photo, i) => (
          <Image key={i} src={photo.src} alt={i === shown ? `${name}: ${photo.alt.charAt(0).toLowerCase()}${photo.alt.slice(1)}` : ""}
            aria-hidden={i === shown ? undefined : true} fill preload={i === 0} placeholder="blur"
            sizes="(min-width: 1360px) 1264px, 92vw" style={{ objectPosition: photo.position }}
            className={`transition-opacity duration-300 ${upright(photo) ? "object-contain" : "object-cover"} ${i === shown ? "opacity-100" : "opacity-0"}`} />
        ))}
        {children}
      </div>

      {tiles.length > 1 && (
        <ul aria-label={`Photos of ${name}`} className={`mt-3 grid gap-1.5 sm:gap-3 ${tiles.length > 5 ? "grid-cols-3 sm:grid-cols-6" : "grid-cols-5"}`}>
          {tiles.map((photo, i) => (
            <li key={i}>
              <button type="button" onClick={() => setShown(i)} aria-pressed={i === shown}
                aria-label={`Show photo ${i + 1} of ${tiles.length}: ${photo.alt}`}
                className={`relative block aspect-4/3 w-full overflow-hidden rounded-[4px] border transition ${i === shown ? "border-gold-bright ring-2 ring-gold-bright ring-offset-2 ring-offset-ink" : "border-gold-line/30 opacity-55 hover:opacity-100"}`}>
                <Image src={photo.src} alt="" fill placeholder="blur" sizes="(min-width: 1360px) 310px, 23vw"
                  style={{ objectPosition: photo.position }} className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
