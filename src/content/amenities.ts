import parking from "@/assets/site/parking.jpg";
import serene from "@/assets/site/serene.jpg";
import sitOut from "@/assets/site/sit-out.jpg";
import snooker from "@/assets/site/snooker.jpg";
import tableTennis from "@/assets/site/table-tennis.jpg";
import type { IconName } from "@/components/icons";

export const inUnit: { label: string; icon: IconName }[] = [
  { label: "Smart lock", icon: "lock" },
  { label: "55-inch smart TV", icon: "tv" },
  { label: "Fully air-conditioned", icon: "snow" },
  { label: "Netflix", icon: "play" },
  { label: "Prime Video", icon: "play" },
  { label: "Fast internet", icon: "wifi" },
  { label: "Modern fitted kitchen", icon: "kitchen" },
  { label: "Washing machine", icon: "washer" },
  { label: "Housekeeping", icon: "sparkle" },
];

/** The short list on each room card */
export const cardAmenities = "Smart lock · 55-inch smart TV · Fast internet · Modern fitted kitchen";

export const onSite: { label: string; icon: IconName }[] = [
  { label: "Restaurant and bar", icon: "glass" },
  { label: "Snooker", icon: "ball" },
  { label: "Table tennis", icon: "paddle" },
  { label: "Sit-out area", icon: "sofa" },
  { label: "Landscaped grounds", icon: "leaf" },
  { label: "Serene environment", icon: "moon" },
  { label: "Free parking", icon: "park" },
];

export const amenityDeck: {
  label: string; icon: IconName; src: typeof sitOut; alt: string; position: string;
}[] = [
  { label: "Sit-out area", icon: "sofa", src: sitOut, alt: "The sit-out area with benches, umbrellas and seating", position: "30% 60%" },
  { label: "Table tennis", icon: "paddle", src: tableTennis, alt: "Table tennis table in the courtyard", position: "50% 55%" },
  { label: "Snooker", icon: "ball", src: snooker, alt: "Snooker table with balls and cues under a red umbrella", position: "50% 60%" },
  { label: "Private balcony", icon: "balcony", src: serene, alt: "Private balcony with two chairs, a small table and a window onto the garden", position: "45% 60%" },
  { label: "Free parking", icon: "park", src: parking, alt: "Covered parking beside the building", position: "62% 60%" },
];
