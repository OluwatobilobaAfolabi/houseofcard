import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import preview from "@/app/opengraph-image.jpg";
import { BookingForm } from "@/components/booking-form";
import { HouseRulesList } from "@/components/house-rules-list";
import { Icon, type IconName } from "@/components/icons";
import { Price } from "@/components/price";
import { RoomGallery } from "@/components/room-gallery";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TourButton, TourProvider } from "@/components/tours";
import { inUnit, onSite } from "@/content/amenities";
import { kindLabel } from "@/content/room-facts";
import { getRoom, rooms } from "@/content/rooms";
import { site } from "@/content/site";
import { tourFor } from "@/content/tours";
import { naira } from "@/lib/money";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => rooms.map((room) => ({ slug: room.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = getRoom((await params).slug);
  if (!room) return {};
  const title = `${room.name} ${kindLabel[room.kind].toLowerCase()} in ${site.area}`;
  const description = `${room.description} ${naira(room.price)} a night.`;
  return {
    title, description,
    alternates: { canonical: `/stay/${room.slug}` },
    openGraph: { title, description, url: `/stay/${room.slug}`, type: "website", siteName: site.name, locale: "en_NG", images: [{ url: preview.src, width: preview.width, height: preview.height }] },
  };
}

export default async function RoomPage({ params }: Props) {
  const room = getRoom((await params).slug);
  if (!room) notFound();

  const tour = tourFor(room);
  const label = [kindLabel[room.kind], room.floor].filter(Boolean).join(" · ");
  const place = room.kind === "apartment" ? "apartment" : "studio";

  const facts = [
    room.bedrooms && { label: "Bedrooms", value: room.bedrooms },
    { label: "Beds", value: room.beds },
    { label: "Sleeps", value: `Up to ${room.sleeps}` },
    room.floor && { label: "Floor", value: room.floor.replace(" floor", "") },
    room.highlight && { label: "Highlight", value: room.highlight },
  ].filter((fact) => !!fact);

  const inRoom = room.balcony
    ? [...inUnit, { label: "Private balcony", icon: "balcony" as const }]
    : inUnit;

  const rules = [
    site.checkIn && { label: "Check-in", value: site.checkIn },
    site.checkOut && { label: "Check-out", value: site.checkOut },
    { label: "Smoking", value: "Not allowed inside" },
    { label: "Refunds", value: "All payments are non-refundable" },
    { label: "Parking", value: "Free" },
  ].filter((rule) => !!rule);

  const tourRooms = tour ? [{ slug: room.slug, name: room.name, line: label, tour }] : [];

  return (
    <TourProvider rooms={tourRooms} reserveHref="#book">
      <SiteHeader current="rooms" reserveHref="#book" />
      <main id="main" className="section-x mx-auto max-w-[1360px] pb-[clamp(80px,9vw,120px)]">
        <nav aria-label="Breadcrumb" className="pt-5 text-[13px] text-muted">
          <ol className="flex flex-wrap items-center gap-x-2.5">
            <li><Link href="/#rooms" className="inline-flex min-h-11 items-center text-muted underline">Rooms</Link></li>
            <li aria-hidden="true">/</li>
            <li>{room.kind === "apartment" ? "Two-Bedroom Apartments" : "Studios"}</li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-cream">{room.name}</li>
          </ol>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-6 pt-4 pb-8">
          <div className="flex flex-col gap-3">
            <p className="label tracking-[0.18em]!">{label}</p>
            <h1 className="font-display text-[clamp(46px,7vw,104px)] leading-[0.98] font-medium tracking-[0.02em]">{room.name}</h1>
          </div>
          <div className="flex flex-col gap-3.5 md:items-end max-sm:w-full">
            <p className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-[clamp(32px,4vw,40px)] font-semibold"><Price amount={room.price} /></span>
              <span className="text-muted">/ night</span>
            </p>
            <div className="flex flex-wrap gap-2.5">
              {tour && <TourButton slug={room.slug} className="btn btn-line max-sm:w-full"><Icon name="tour" size={17} stroke={1.8} />Take a 3D tour</TourButton>}
              <a href="#book" className="btn btn-gold max-sm:w-full">Book your stay</a>
            </div>
          </div>
        </div>

        <RoomGallery name={room.name} photos={room.photos}>
          {tour && (
            <TourButton slug={room.slug} className="absolute right-4 bottom-4 inline-flex min-h-[46px] items-center gap-2 rounded-[2px] border border-white/40 bg-black/55 px-[18px] text-sm font-semibold text-white backdrop-blur-sm">
              <Icon name="tour" size={17} stroke={1.8} />Open 360° tour
            </TourButton>
          )}
        </RoomGallery>

        <div className="mt-[clamp(48px,6vw,72px)] flex flex-wrap items-start gap-12">
          <div className="flex min-w-0 flex-[999_1_min(560px,100%)] flex-col gap-[52px]">
            <section aria-label="Key facts">
              <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(150px,100%),1fr))] gap-3">
                {facts.map((fact) => (
                  <div key={fact.label} className="panel flex flex-col gap-1.5 p-[18px]">
                    <dt className="font-display text-xs tracking-[0.18em] text-muted uppercase">{fact.label}</dt>
                    <dd className="font-display text-[26px] leading-[1.1] font-semibold">{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section aria-labelledby="about" className="flex flex-col gap-3.5">
              <h2 id="about" className="h2-room">About {room.name}</h2>
              <p className="max-w-[680px] text-[17px] leading-[1.75] text-cream-2">{room.description}</p>
            </section>

            {room.amenitiesConfirmed && <IconSection id="in-room" title={`In this ${place}`} items={inRoom} />}
            <IconSection id="on-site" title="On site" note="Shared by all guests" items={onSite} />

            <section id="rules" aria-labelledby="rules-title" className="flex flex-col gap-5 border-t border-gold-line/22 pt-10">
              <h2 id="rules-title" className="h2-room">House rules</h2>
              <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(200px,100%),1fr))] gap-3">
                {rules.map((rule) => (
                  <div key={rule.label} className="panel flex flex-col gap-1.5 p-4">
                    <dt className="font-display text-xs tracking-[0.18em] text-muted uppercase">{rule.label}</dt>
                    <dd className="text-[15px]">{rule.value}</dd>
                  </div>
                ))}
              </dl>
              <details className="border-y border-gold-line/22">
                <summary className="flex min-h-[52px] cursor-pointer items-center font-display text-sm font-semibold tracking-[0.18em] text-gold uppercase">Read the full house rules</summary>
                <div className="pt-1 pb-6"><HouseRulesList /></div>
              </details>
            </section>

            <section aria-labelledby="where" className="flex flex-col items-start gap-4 border-t border-gold-line/22 pt-10">
              <h2 id="where" className="h2-room">Location</h2>
              <p className="leading-[1.7] text-cream-2">{site.address}<br />Nearest landmark: {site.landmark}</p>
              <a href={site.mapsUrl} target="_blank" rel="noopener" className="btn btn-line min-h-12"><Icon name="pin" size={16} stroke={1.8} />Get directions<span className="sr-only"> (opens Google Maps in a new tab)</span></a>
            </section>
          </div>

          <aside id="book" aria-labelledby="book-title" className="panel flex flex-[1_1_340px] flex-col gap-[18px] p-[clamp(20px,3vw,28px)] shadow-[0_30px_80px_rgb(0_0_0/0.55)]">
            <h2 id="book-title" className="font-display text-[28px] font-medium tracking-[0.02em]">Book your stay</h2>
            <p className="flex flex-wrap items-baseline gap-2">
              <span className="font-display text-[32px] font-semibold"><Price amount={room.price} /></span>
              <span className="text-muted">/ night</span>
            </p>
            <BookingForm fixedRoom={room.slug} />
            {site.whatsapp && <p className="text-xs text-muted">Questions? <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noopener">Message us on WhatsApp</a></p>}
          </aside>
        </div>
      </main>
      <SiteFooter reserveHref="#book" />
    </TourProvider>
  );
}

function IconSection({ id, title, note, items }: { id: string; title: string; note?: string; items: { label: string; icon: IconName }[] }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-5 border-t border-gold-line/22 pt-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id={id} className="h2-room">{title}</h2>
        {note && <p className="text-[13px] text-muted">{note}</p>}
      </div>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(210px,100%),1fr))] gap-x-5 gap-y-3.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-3 text-[15px]">
            <span className="grid size-10 shrink-0 place-items-center rounded-[2px] border border-gold-line/40 text-gold"><Icon name={item.icon} /></span>
            {item.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
