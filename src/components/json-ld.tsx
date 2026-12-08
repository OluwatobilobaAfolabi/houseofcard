import { rooms } from "@/content/rooms";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/** Tells Google what the business is and where it is. */
export function JsonLd() {
  const prices = rooms.map((room) => room.price);
  const data = {
    "@context": "https://schema.org",
    "@type": "LodgingBusiness",
    name: site.name,
    description: site.description,
    url: siteUrl(),
    image: `${siteUrl()}/opengraph-image.jpg`,
    email: site.email,
    ...(site.phone && { telephone: site.phone }),
    ...(site.checkIn && { checkinTime: site.checkIn }),
    ...(site.checkOut && { checkoutTime: site.checkOut }),
    hasMap: site.mapsUrl,
    priceRange: `NGN ${Math.min(...prices)} - NGN ${Math.max(...prices)}`,
    currenciesAccepted: "NGN",
    address: {
      "@type": "PostalAddress",
      streetAddress: site.street,
      addressLocality: site.city,
      addressCountry: "NG",
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
