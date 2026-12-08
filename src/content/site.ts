/**
 * Everything about the business that appears on more than one page.
 * Change it here once and the whole site updates.
 * A value of null means "not known yet": the site hides it.
 */
export const site = {
  name: "House of Cards",
  tagline: "Where luxury meets comfort",
  description: "Two-bedroom apartments and studios in Utako, Abuja.",
  address: "No. 4 Jerry Gana Close, Utako, Abuja",
  street: "No. 4 Jerry Gana Close, Utako",
  city: "Abuja",
  area: "Utako, Abuja",
  landmark: "Amala Garden, Red Cross",
  mapsUrl: "https://maps.app.goo.gl/rqPwxoLAepNKhTfX8",
  email: "houseofcardcard@gmail.com",
  phone: null as string | null,
  /** Digits only, with country code, for example 2348012345678 */
  whatsapp: null as string | null,
  checkIn: null as string | null,
  checkOut: null as string | null,
  /** Price of one airport trip, in naira */
  airportTrip: 30_000,
  smokingPenalty: 250_000,
};

/** Facts the owner still has to confirm. Delete a line once it is confirmed. */
export const unconfirmed: string[] = [
  "Business name: the logo says House of Card, the design says House of Cards",
  "Email address",
  "Apartment price of 200,000 naira a night",
  "Airport trip price and when it is paid",
  "No-refunds rule",
];
