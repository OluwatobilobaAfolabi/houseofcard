import Image from "next/image";
import Link from "next/link";
import { cardAmenities } from "@/content/amenities";
import type { Room } from "@/content/rooms";
import { tourFor } from "@/content/tours";
import { bedLine } from "@/lib/room-text";
import { Icon, Suit } from "./icons";
import { Price } from "./price";
import { ReserveLink } from "./reserve-link";
import { TourButton } from "./tours";

function Corner({ room, flip }: { room: Room; flip?: boolean }) {
  return (
    <div aria-hidden="true" className={`flex flex-col items-center gap-1 pl-1 font-display text-lg leading-none font-bold text-gold ${flip ? "rotate-180" : ""}`}>
      {room.code}
      <Suit name={room.kind === "apartment" ? "spade" : "diamond"} size={13} />
    </div>
  );
}

export function RoomCard({ room }: { room: Room }) {
  const tour = tourFor(room);
  const details = `/stay/${room.slug}`;
  return (
    <article aria-labelledby={`room-${room.slug}`} className="play-card relative flex flex-col gap-3.5 px-[18px] pt-[18px] pb-5">
      <div className="flex items-start justify-between">
        <Corner room={room} />
        {tour && <span className="rounded-[2px] border border-gold-line/40 px-2.5 py-1.5 text-[11px] font-semibold tracking-[0.14em] text-gold">360° TOUR</span>}
      </div>
      <Link href={details} tabIndex={-1} aria-hidden="true" className="relative block aspect-4/3 overflow-hidden rounded-lg border border-gold-line/35">
        <Image src={room.photos[0].src} alt="" fill placeholder="blur" sizes="(min-width: 1260px) 345px, (min-width: 760px) 45vw, 90vw" className="object-cover" style={{ objectPosition: room.photos[0].position }} />
      </Link>
      <div>
        <h4 id={`room-${room.slug}`} className="font-display text-2xl font-semibold tracking-[0.04em]">
          <Link href={details} className="text-cream">{room.name}</Link>
        </h4>
        <p className="mt-1.5 text-[13px] text-muted">{[room.floor, bedLine(room), `Sleeps ${room.sleeps}`].filter(Boolean).join(" · ")}</p>
      </div>
      {room.highlight && <p className="self-start rounded-[2px] border border-gold-line/50 px-2.5 py-1.5 text-xs font-semibold tracking-[0.08em] text-gold-bright uppercase">{room.highlight}</p>}
      <p className="text-sm leading-[1.6] font-light text-cream-2">{room.description}</p>
      {room.amenitiesConfirmed && <p className="text-[12.5px] leading-[1.55] text-muted">{cardAmenities}</p>}
      <p className="mt-auto flex flex-wrap items-baseline gap-1.5 pt-1">
        <span className="font-display text-2xl font-semibold text-gold"><Price amount={room.price} /></span>
        <span className="text-[13px] text-muted">/ night</span>
      </p>
      {/* Reserve is the main action; details and the tour come second. */}
      <div className="flex flex-wrap items-center gap-3">
        <ReserveLink slug={room.slug} name={room.name} className="btn btn-gold min-h-12 flex-1 basis-28 px-4 tracking-[0.12em]" />
        {tour ? (
          <TourButton slug={room.slug} className="btn btn-line min-h-12 flex-1 basis-28 px-4 tracking-[0.12em]">
            <Icon name="tour" size={16} stroke={2} />Take a tour<span className="sr-only"> of {room.name}</span>
          </TourButton>
        ) : (
          <Link href={details} aria-label={`${room.name} details`} className="btn btn-line min-h-12 flex-1 basis-28 px-4 tracking-[0.12em]">Details</Link>
        )}
        {tour && <Link href={details} aria-label={`${room.name} details`} className="text-link">Details</Link>}
      </div>
      <div className="flex justify-end"><Corner room={room} flip /></div>
    </article>
  );
}
