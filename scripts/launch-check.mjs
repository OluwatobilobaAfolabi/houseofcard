// Lists what is still missing before launch. Run: npm run launch-check
import { roomFacts } from "../src/content/room-facts.ts";
import { site, unconfirmed } from "../src/content/site.ts";
import { readFileSync } from "node:fs";

const list = (title, items) => console.log(`\n${title}\n${items.length ? items.map((item) => `  - ${item}`).join("\n") : "  Done"}`);

list("Missing details", (["phone", "whatsapp", "checkIn", "checkOut"]).filter((key) => !site[key]));
list("To confirm", unconfirmed);
list("Rooms without confirmed amenities", roomFacts.filter((room) => !room.amenitiesConfirmed).map((room) => room.name));
list("Rooms without a floor", roomFacts.filter((room) => !room.floor).map((room) => room.name));
const roomsFile = readFileSync("src/content/rooms.ts", "utf8");
list("Photos and tours", [
  ...roomFacts.filter((room) => !(roomsFile.match(/realPhotos = new Set<RoomSlug>\(\[(.*?)\]/)?.[1] ?? "").includes(`"${room.slug}"`))
    .map((room) => `${room.name} photos are still stand-ins`),
  ...(roomsFile.includes("tour: null") ? ["360 tours are hidden until real ones are added"] : []),
]);
const needed = ["NEXT_PUBLIC_SITE_URL", "DATABASE_URL", "RESEND_API_KEY", "BOOKING_FROM_EMAIL", "BOOKING_NOTIFY_EMAIL", "BOOKING_HASH_SECRET"];
list("Settings not found on this computer (they also need adding on the live site)", needed.filter((key) => !process.env[key]));
