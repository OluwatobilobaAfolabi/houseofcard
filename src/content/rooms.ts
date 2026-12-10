import type { StaticImageData } from "next/image";
import coloradoDining from "@/assets/rooms/colorado-dining.jpg";
import coloradoLiving from "@/assets/rooms/colorado-living-room.jpg";
import coloradoNook from "@/assets/rooms/colorado-nook.jpg";
import georgiaDining from "@/assets/rooms/georgia-dining.jpg";
import georgiaLiving from "@/assets/rooms/georgia-living-room.jpg";
import montanaDining from "@/assets/rooms/montana-dining.jpg";
import montanaLiving from "@/assets/rooms/montana-living-room.jpg";
import newYorkDining from "@/assets/rooms/new-york-dining.jpg";
import newYorkLiving from "@/assets/rooms/new-york-living-room.jpg";
import newYorkSeating from "@/assets/rooms/new-york-seating.jpg";
import washingtonDining from "@/assets/rooms/washington-dining.jpg";
import washingtonLiving from "@/assets/rooms/washington-living-room.jpg";
import washingtonLounge from "@/assets/rooms/washington-lounge.jpg";
import washingtonShower from "@/assets/rooms/washington-shower.jpg";
import newYorkBedroom from "@/assets/rooms/new-york-bedroom.jpg";
import coloradoBedroom from "@/assets/rooms/colorado-bedroom.jpg";
import texasBedroom from "@/assets/rooms/texas-bedroom.jpg";
import washingtonBedroom from "@/assets/rooms/washington-bedroom.jpg";
import montanaBedroom from "@/assets/rooms/montana-bedroom.jpg";
import georgiaBedroom from "@/assets/rooms/georgia-bedroom.jpg";
import nevadaBedroom from "@/assets/rooms/nevada-bedroom.jpg";
import bostonBedroom from "@/assets/rooms/boston-bedroom.jpg";
import arizonaBedroom from "@/assets/rooms/arizona-bedroom.jpg";
import balconyTwoChairs from "@/assets/rooms/balcony-two-chairs.jpg";
import balconyMarbleTable from "@/assets/rooms/balcony-marble-table.jpg";
import balconyWhiteTable from "@/assets/rooms/balcony-white-table.jpg";
import kitchenAFridge from "@/assets/rooms/kitchen-a-fridge.jpg";
import kitchenAWide from "@/assets/rooms/kitchen-a-wide.jpg";
import kitchenBClose from "@/assets/rooms/kitchen-b-close.jpg";
import kitchenBFridge from "@/assets/rooms/kitchen-b-fridge.jpg";
import kitchenBHob from "@/assets/rooms/kitchen-b-hob.jpg";
import studioKitchenA from "@/assets/rooms/studio-kitchen-a.jpg";
import studioKitchenB from "@/assets/rooms/studio-kitchen-b.jpg";
import studioToilet from "@/assets/rooms/studio-toilet.jpg";
import { roomFacts, type RoomFacts, type RoomSlug } from "./room-facts";
import type { Tour } from "./tours";

/** position moves the crop, like "50% 60%", when a photo is cut to fit its frame. */
export type Photo = { src: StaticImageData; alt: string; position?: string };

export type Room = RoomFacts & {
  photos: [Photo, ...Photo[]];
  /** true while the photos are stand-ins, not the real room */
  samplePhotos: boolean;
  /** null until real 360 photos exist. The tour button stays hidden. */
  tour: Tour | null;
};

// The apartment kitchens look alike, so these photos are shared between apartments.
const kitchen = {
  aWide: { src: kitchenAWide, alt: "Kitchen with a gas hob, microwave, sink and wall cabinets", position: "50% 55%" },
  aFridge: { src: kitchenAFridge, alt: "Kitchen with a fridge, kettle, gas hob and microwave", position: "50% 72%" },
  bHob: { src: kitchenBHob, alt: "Kitchen with a gas hob, microwave, kettle and sink", position: "50% 80%" },
  bClose: { src: kitchenBClose, alt: "Gas hob, microwave and kettle on a granite worktop", position: "40% 50%" },
  bFridge: { src: kitchenBFridge, alt: "Kitchen with a fridge, kettle, gas hob and microwave", position: "45% 50%" },
} satisfies Record<string, Photo>;

/** The upstairs balconies look alike, so some apartments share a photo. */
const balcony = {
  twoChairs: { src: balconyTwoChairs, alt: "Private balcony with two chairs, a small table and a view of the trees", position: "50% 60%" },
  marbleTable: { src: balconyMarbleTable, alt: "Private balcony with a chair, a marble table and a view of the trees", position: "50% 60%" },
  whiteTable: { src: balconyWhiteTable, alt: "Private balcony with a chair, a white table and a view of the trees", position: "50% 60%" },
} satisfies Record<string, Photo>;

/** The studios' kitchens and bathrooms look alike, so they share these photos. */
const studio = {
  kitchenA: { src: studioKitchenA, alt: "Kitchenette with a gas hob, kettle, microwave, sink and wall cabinets", position: "50% 62%" },
  kitchenB: { src: studioKitchenB, alt: "Kitchenette with a two-burner gas hob, sink, microwave and open shelves of plates", position: "50% 58%" },
  toilet: { src: studioToilet, alt: "Bathroom with a toilet, basin, lit mirror and water heater", position: "50% 62%" },
} satisfies Record<string, Photo>;

const photos: Record<RoomSlug, [Photo, ...Photo[]]> = {
  "new-york": [
    { src: newYorkLiving, alt: "Living room with an orange corner sofa, two armchairs and a wall-mounted TV", position: "50% 62%" },
    { src: newYorkBedroom, alt: "Bedroom with a double bed, gold cushions, a wall-mounted TV and a mini fridge", position: "50% 65%" },
    { src: newYorkDining, alt: "Dining table for four", position: "50% 38%" },
    { src: newYorkSeating, alt: "Private balcony with a bench and side table in the sun", position: "47% 50%" },
    kitchen.bHob,
  ],
  colorado: [
    { src: coloradoLiving, alt: "Living room with a blue corner sofa, two armchairs and a wood-panelled TV wall", position: "50% 70%" },
    { src: coloradoBedroom, alt: "Bedroom with a double bed, an upholstered headboard, a mini fridge and a standing fan", position: "50% 65%" },
    { src: coloradoDining, alt: "Dining table for four with blue chairs", position: "50% 62%" },
    { src: coloradoNook, alt: "Private balcony with two chairs, a small table and a large window onto the garden", position: "50% 62%" },
    kitchen.aWide,
  ],
  texas: [{ src: texasBedroom, alt: "Bedroom with a double bed, a mini fridge and lit ceiling trim", position: "50% 65%" }, balcony.twoChairs, kitchen.bHob],
  washington: [
    { src: washingtonLiving, alt: "Living room with beige sofas, two armchairs and a lit TV wall", position: "50% 55%" },
    { src: washingtonBedroom, alt: "Bedroom with a double bed, a padded headboard, a wall-mounted TV and a mini fridge", position: "50% 65%" },
    { src: washingtonLounge, alt: "Second seating area with a sofa and two armchairs" },
    { src: washingtonDining, alt: "Round dining table with three chairs", position: "50% 45%" },
    balcony.marbleTable,
    kitchen.aFridge,
  ],
  montana: [
    { src: montanaLiving, alt: "Living room with a blue corner sofa, two armchairs and a patterned rug", position: "50% 60%" },
    { src: montanaBedroom, alt: "Bedroom with a double bed, teal cushions and a mini fridge", position: "50% 65%" },
    { src: montanaDining, alt: "Dining table for four with teal chairs", position: "50% 62%" },
    // The same shower photo as Washington, at the owner's request.
    { src: washingtonShower, alt: "Walk-in shower with a rain shower head" },
    balcony.whiteTable,
    kitchen.bClose,
  ],
  georgia: [
    { src: georgiaLiving, alt: "Living room with grey sofas, a patterned rug and a marble TV wall", position: "50% 38%" },
    { src: georgiaBedroom, alt: "Bedroom with a double bed, a mini fridge, a wall-mounted TV and a standing fan", position: "50% 65%" },
    { src: georgiaDining, alt: "Round dining table with three green chairs", position: "50% 60%" },
    balcony.twoChairs,
    kitchen.bFridge,
  ],
  nevada: [{ src: nevadaBedroom, alt: "Bedroom with a double bed, a wall-mounted TV, a mini fridge, a standing fan and a wardrobe", position: "50% 60%" }, studio.kitchenA, studio.toilet],
  boston: [{ src: bostonBedroom, alt: "Bedroom with a double bed, a tall padded headboard, a wall-mounted TV, a mini fridge and a standing fan", position: "50% 60%" }, studio.kitchenB, studio.toilet],
  arizona: [{ src: arizonaBedroom, alt: "Bedroom with a double bed, a fan-shaped headboard, a wardrobe and a smart-lock door", position: "40% 50%" }, studio.kitchenA, studio.toilet],
};

/** Rooms whose photos are real. Any other room still uses stand-in photos that must be replaced before launch. */
const realPhotos = new Set<RoomSlug>(["new-york", "washington", "montana", "colorado", "georgia", "texas", "nevada", "boston", "arizona"]);

export const rooms: Room[] = roomFacts.map((facts) => ({
  ...facts,
  photos: photos[facts.slug],
  samplePhotos: !realPhotos.has(facts.slug),
  tour: null,
}));

export const getRoom = (slug: string) => rooms.find((room) => room.slug === slug);
