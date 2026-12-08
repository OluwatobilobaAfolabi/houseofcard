/** Room details, without photos, so the booking checks can use them anywhere. */
export const roomSlugs = [
  "new-york", "colorado", "texas", "washington", "montana", "georgia",
  "nevada", "boston", "arizona",
] as const;

export type RoomSlug = (typeof roomSlugs)[number];
export type RoomKind = "apartment" | "studio";

export type RoomFacts = {
  slug: RoomSlug;
  name: string;
  /** Letters in the corner of the playing card */
  code: string;
  kind: RoomKind;
  floor: string | null;
  bedrooms: number | null;
  beds: number;
  sleeps: number;
  /** Naira per night */
  price: number;
  description: string;
  highlight: string | null;
  /** Has its own private balcony */
  balcony: boolean;
  /** Show the in-room amenities only once they are confirmed for this room */
  amenitiesConfirmed: boolean;
};

const APARTMENT_PRICE = 200_000;
const STUDIO_PRICE = 60_000;

const apartment = (
  slug: RoomSlug, name: string, code: string, floor: string, extra: Partial<RoomFacts> = {},
): RoomFacts => ({
  slug, name, code, floor,
  kind: "apartment", bedrooms: 2, beds: 2, sleeps: 5, price: APARTMENT_PRICE,
  // Every apartment has the same in-room amenities (owner confirmed).
  description: `A ${floor.toLowerCase().replace(" ", "-")} two-bedroom apartment for up to five guests, with a private balcony, fitted kitchen, washing machine, fast internet and smart-lock entry.`,
  highlight: null, balcony: true, amenitiesConfirmed: true, ...extra,
});

const studio = (
  slug: RoomSlug, name: string, code: string, extra: Partial<RoomFacts> = {},
): RoomFacts => ({
  slug, name, code, floor: null,
  kind: "studio", bedrooms: null, beds: 1, sleeps: 2, price: STUDIO_PRICE,
  description: "A studio for up to two guests.",
  highlight: null, balcony: false, amenitiesConfirmed: false, ...extra,
});

export const roomFacts: RoomFacts[] = [
  apartment("new-york", "New York", "NY", "Ground floor"),
  apartment("colorado", "Colorado", "CO", "Ground floor"),
  apartment("texas", "Texas", "TX", "First floor"),
  apartment("washington", "Washington", "WA", "First floor"),
  apartment("montana", "Montana", "MT", "Top floor"),
  apartment("georgia", "Georgia", "GA", "Top floor"),
  studio("nevada", "Nevada", "NV"),
  studio("boston", "Boston", "BOS"),
  studio("arizona", "Arizona", "AZ", {
    description:
      "A studio for up to two guests, with a fitted kitchen, washing machine, 55-inch TV, fast internet and smart-lock entry.",
    amenitiesConfirmed: true,
  }),
];

export const kindLabel: Record<RoomKind, string> = {
  apartment: "Two-Bedroom Apartment",
  studio: "Studio",
};

export const getRoomFacts = (slug: string) => roomFacts.find((room) => room.slug === slug);
