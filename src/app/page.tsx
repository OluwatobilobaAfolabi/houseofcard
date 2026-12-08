import Image from "next/image";
import courtyard from "@/assets/site/courtyard.jpg";
import hero from "@/assets/site/hero.jpg";
import restaurant from "@/assets/site/restaurant.jpg";
import restaurantDining from "@/assets/site/restaurant-dining.jpg";
import restaurantLounge from "@/assets/site/restaurant-lounge.jpg";
import { BookingForm } from "@/components/booking-form";
import { DealCards } from "@/components/deal-cards";
import { EqualCards } from "@/components/equal-cards";
import { Icon, Suit } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { LineLabel, SuitDivider } from "@/components/ornaments";
import { Price } from "@/components/price";
import { RoomCard } from "@/components/room-card";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TourProvider } from "@/components/tours";
import { amenityDeck, inUnit } from "@/content/amenities";
import { kindLabel, type RoomKind } from "@/content/room-facts";
import { rooms } from "@/content/rooms";
import { site } from "@/content/site";
import { tourFor } from "@/content/tours";
import { capital, countWord, listNames } from "@/lib/room-text";

const apartments = rooms.filter((room) => room.kind === "apartment");
const studios = rooms.filter((room) => room.kind === "studio");

const lowest = (list: typeof rooms) => Math.min(...list.map((room) => room.price));
const most = (list: typeof rooms) => Math.max(...list.map((room) => room.sleeps));

export default function HomePage() {
  const tourRooms = rooms.flatMap((room) => {
    const tour = tourFor(room);
    const line = [kindLabel[room.kind], room.floor].filter(Boolean).join(" · ");
    return tour ? [{ slug: room.slug, name: room.name, line, tour }] : [];
  });
  const allHaveTours = tourRooms.length === rooms.length;
  const confirmed = rooms.filter((room) => room.amenitiesConfirmed);
  const allConfirmed = confirmed.length === rooms.length;
  const balcony = rooms.filter((room) => room.balcony);
  const everyApartment = balcony.length === apartments.length && balcony.every((room) => room.kind === "apartment");
  const frame = "relative overflow-hidden rounded-[4px] border border-gold-line/30";

  return (
    <TourProvider rooms={tourRooms} reserveHref="#reserve">
      <JsonLd />
      <div className="absolute inset-x-0 top-0 z-10"><SiteHeader current="home" /></div>
      <main id="main">
      <section aria-labelledby="hero-title" className="relative flex min-h-[min(920px,100svh)] flex-col overflow-hidden">
        <Image src={hero} alt="" fill preload placeholder="blur" sizes="100vw" className="object-cover object-[50%_30%]" />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(90deg,rgb(10_9_8/0.94)_0%,rgb(10_9_8/0.78)_38%,rgb(10_9_8/0.2)_72%,rgb(10_9_8/0.1)_100%)] max-md:bg-none max-md:bg-ink/62" />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[220px] bg-linear-to-t from-ink to-transparent" />
        <div className="section-x relative mx-auto flex w-full max-w-[1360px] flex-1 flex-col justify-center gap-[30px] pt-[calc(101px+clamp(56px,8vw,120px))] pb-[clamp(72px,9vw,120px)]">
          <p className="label flex flex-wrap items-center gap-x-3.5 gap-y-2 leading-relaxed tracking-[0.28em]!">
            <span aria-hidden="true" className="h-px w-12 bg-gold-line" />
            <span>Serviced apartments &amp; studios<span className="max-sm:hidden"> · </span><span className="max-sm:block">{site.area}</span></span>
          </p>
          <h1 id="hero-title" className="gold-text max-w-[860px] font-display text-[clamp(44px,6.4vw,96px)] leading-[1.05] font-medium tracking-[0.01em]">{site.tagline}.</h1>
          <p className="max-w-[520px] text-[19px] leading-[1.7] font-light text-[#e9dfc9]">{site.description}</p>
          <div className="flex flex-wrap gap-3.5 pt-2">
            <a href="#reserve" className="btn btn-gold min-h-14 px-[30px] text-sm max-sm:w-full">Book your stay</a>
            <a href="#rooms" className="btn btn-line min-h-14 px-7 text-sm max-sm:w-full">View apartments</a>
          </div>
        </div>
      </section>

        <section id="rooms" aria-labelledby="rooms-title" className="section-x overflow-x-clip pt-[clamp(80px,9vw,140px)] pb-[clamp(100px,11vw,160px)]">
          <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 text-center">
            <SuitDivider />
            <p className="label">Rooms</p>
            <h2 id="rooms-title" className="h2">Choose your hand.</h2>
            <p className="text-[17px] leading-[1.7] font-light text-[#c9bea7]">
              {capital(countWord(apartments.length))} two-bedroom apartments and {countWord(studios.length)} studios.
              {allHaveTours && " Walk through each one in 360° before you book."}
            </p>
          </div>
          <EqualCards>
            <DealCards>
              <RoomGroup kind="apartment" title="Two-Bedroom Apartments" list={apartments} note={`Sleeps up to ${most(apartments)} · 2 bedrooms`} />
              <RoomGroup kind="studio" title="Studios" list={studios} note={`Sleeps up to ${most(studios)} · 1 bed`} />
            </DealCards>
          </EqualCards>
        </section>

        <section id="amenities" aria-labelledby="amenities-title" className="section-x section-y overflow-x-clip border-t border-gold-line/18 bg-raised">
          <div className="mx-auto flex max-w-[1200px] flex-col gap-12">
            <div className="flex flex-col items-center gap-[18px] text-center">
              <p className="label">Amenities</p>
              <h2 id="amenities-title" className="h2">Everything in hand.</h2>
              <p className="text-[15px] text-muted">On site and shared by all guests</p>
            </div>
            <div className="deck">
              {amenityDeck.map((item) => (
                <figure key={item.label} className="deck-card">
                  <div className="relative aspect-3/4 overflow-hidden rounded-lg border border-gold-line/35">
                    <Image src={item.src} alt={item.alt} fill placeholder="blur" sizes="(max-width: 640px) 70vw, 480px" className="object-cover" style={{ objectPosition: item.position }} />
                    <span aria-hidden="true" className="absolute top-2.5 left-2.5 grid size-[34px] place-items-center rounded-[2px] border border-gold-line/55 bg-ink/72 text-gold"><Icon name={item.icon} size={17} /></span>
                  </div>
                  <figcaption className="text-center font-display text-[13px] leading-snug font-semibold tracking-[0.06em] uppercase">{item.label}</figcaption>
                </figure>
              ))}
            </div>
            <p className="text-center font-display text-[13px] leading-relaxed font-semibold tracking-[0.16em] text-gold uppercase">Also on site · Restaurant and bar · Landscaped grounds</p>
            {confirmed.length > 0 && (
              <div className="panel flex flex-col gap-[22px] p-[clamp(26px,3vw,40px)]">
                <div className="flex flex-wrap items-baseline justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold tracking-[0.08em] uppercase">{allConfirmed ? "In every unit" : "In the units"}</h3>
                  {!allConfirmed && <p className="text-[13px] text-muted">Confirmed for {listNames(confirmed.map((room) => room.name))}</p>}
                </div>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(180px,100%),1fr))] gap-x-[18px] gap-y-4">
                  {inUnit.map((item) => (
                    <li key={item.label} className="flex items-center gap-3 text-[15px]"><span className="text-gold"><Icon name={item.icon} size={22} stroke={1.5} /></span>{item.label}</li>
                  ))}
                </ul>
                {balcony.length > 0 && (
                  <p className="flex items-center gap-3 border-t border-gold-line/22 pt-4 text-sm text-cream-2">
                    <span className="text-gold"><Icon name="balcony" size={20} stroke={1.5} /></span>
                    {everyApartment ? "Private balcony in every two-bedroom apartment" : `Private balcony: ${listNames(balcony.map((room) => room.name))} only`}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        <section id="restaurant" aria-labelledby="restaurant-title" className="section-x section-y border-y border-gold-line/18">
          <div className="mx-auto grid max-w-[1280px] grid-cols-[repeat(auto-fit,minmax(min(460px,100%),1fr))] items-center gap-[clamp(40px,6vw,96px)]">
            <div className="flex max-w-[520px] flex-col items-start gap-6">
              <LineLabel>On site</LineLabel>
              <h2 id="restaurant-title" className="h2">Restaurant <em className="font-accent font-normal text-gold italic">&amp;</em> bar</h2>
              <p className="text-[17px] leading-[1.75] font-light text-[#d8cdb6]">On site and shared by all guests, with snooker, table tennis and a sit-out area close by.</p>
              <a href="#reserve" className="btn btn-gold">Book your stay</a>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div className={`${frame} col-span-2 aspect-16/10`}><Image src={restaurant} alt="The restaurant, with leather booths and the bar beyond" fill placeholder="blur" sizes="(min-width: 1060px) 590px, 92vw" className="object-cover object-[50%_55%]" /></div>
              <div className={`${frame} aspect-square`}><Image src={restaurantLounge} alt="Wicker lounge chairs and leather bar stools against a wood-panelled wall" fill placeholder="blur" sizes="(min-width: 1060px) 290px, 45vw" className="object-cover object-[62%_60%]" /></div>
              <div className={`${frame} aspect-square`}><Image src={restaurantDining} alt="The dining room, with leather chairs, tables set with flowers, and wicker lounge chairs" fill placeholder="blur" sizes="(min-width: 1060px) 290px, 45vw" className="object-cover object-[45%_60%]" /></div>
            </div>
          </div>
        </section>

        <section id="location" aria-labelledby="location-title" className="section-x pt-[clamp(80px,9vw,140px)]">
          <div className="mx-auto grid max-w-[1280px] grid-cols-[repeat(auto-fit,minmax(min(460px,100%),1fr))] items-center gap-[clamp(40px,6vw,96px)]">
            <div className={`${frame} aspect-4/3`}><Image src={courtyard} alt="The sit-out area at night, with a snooker table, lit umbrellas and seating" fill placeholder="blur" sizes="(min-width: 1060px) 590px, 92vw" className="object-cover object-[55%_50%]" /></div>
            <div className="flex flex-col items-start gap-6">
              <LineLabel>Location</LineLabel>
              <h2 id="location-title" className="h2">{site.area}</h2>
              <dl className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-x-7 gap-y-5 border-y border-gold-line/25 py-[22px]">
                <Fact label="Address">{site.address}</Fact>
                <Fact label="Landmark">{site.landmark}</Fact>
                <Fact label="Email"><a href={`mailto:${site.email}`} className="break-words text-cream">{site.email}</a></Fact>
                {site.phone && <Fact label="Phone"><a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="text-cream">{site.phone}</a></Fact>}
                {site.whatsapp && <Fact label="WhatsApp"><a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener" className="text-cream">Message us on WhatsApp</a></Fact>}
              </dl>
              <a href={site.mapsUrl} target="_blank" rel="noopener" className="btn btn-line">Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span></a>
            </div>
          </div>
        </section>

        <section id="reserve" aria-labelledby="reserve-title" className="relative overflow-hidden px-[clamp(16px,4vw,48px)] py-[clamp(90px,10vw,150px)]">
          <Suit name="spade" size={900} className="pointer-events-none absolute top-1/2 left-1/2 -translate-1/2 text-gold-line opacity-[0.035]" />
          <div className="relative mx-auto flex max-w-[900px] flex-col items-center gap-[22px] rounded-[6px] border border-gold-line/65 bg-card p-[clamp(32px,5vw,68px)] text-center shadow-[inset_0_0_0_10px_#13110F,inset_0_0_0_11px_rgb(214_174_82/0.28),0_40px_100px_rgb(0_0_0/0.6)]">
            <SuitDivider />
            <p className="label">Reservations</p>
            <h2 id="reserve-title" className="h2 text-[clamp(34px,4vw,56px)]!">Book your stay.</h2>
            {site.checkIn && site.checkOut && <p className="text-sm text-muted">Check-in {site.checkIn} · Check-out {site.checkOut}</p>}
            <BookingForm />
          </div>
        </section>
      </main>
      <SiteFooter />
    </TourProvider>
  );
}

function RoomGroup({ kind, title, list, note }: { kind: RoomKind; title: string; list: typeof rooms; note: string }) {
  return (
    <>
      <div className="mx-auto mt-[clamp(56px,7vw,96px)] flex max-w-[1200px] flex-wrap items-baseline justify-between gap-x-6 gap-y-3 border-b border-gold-line/28 pb-[18px]">
        <h3 className="flex items-center gap-3 font-display text-[clamp(22px,2.4vw,26px)] font-semibold tracking-[0.04em]">
          <Suit name={kind === "apartment" ? "spade" : "diamond"} size={18} className="shrink-0 text-gold" />{title}
        </h3>
        <p className="text-sm text-muted">{note} · from <Price amount={lowest(list)} /> / night</p>
      </div>
      <div className="hand mx-auto mt-10 max-w-[1200px]">
        {list.map((room) => <RoomCard key={room.slug} room={room} />)}
      </div>
    </>
  );
}

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <dt className="font-display text-xs tracking-[0.22em] text-gold uppercase">{label}</dt>
      <dd className="text-[15px]">{children}</dd>
    </div>
  );
}
