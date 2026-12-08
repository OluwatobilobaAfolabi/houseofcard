import { getRoomFacts } from "@/content/room-facts";
import { site } from "@/content/site";
import { countNights } from "./schema";

export function estimate(b: { room: string; checkIn: string; checkOut: string; pickup: boolean; dropoff: boolean }) {
  const room = getRoomFacts(b.room);
  const nights = Math.max(0, countNights(b.checkIn, b.checkOut));
  const trips = Number(b.pickup) + Number(b.dropoff);
  const stay = (room?.price ?? 0) * nights;
  const airport = trips * site.airportTrip;
  return { nights, trips, stay, airport, total: stay + airport };
}
