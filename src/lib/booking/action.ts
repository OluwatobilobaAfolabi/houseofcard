"use server";

import { headers } from "next/headers";
import type { BookingInput, BookingMeta } from "./schema";
import { bookingServices } from "./services";
import { handleBooking, unavailable, type SubmitResult } from "./submit";

export async function submitBooking(input: BookingInput, meta: BookingMeta): Promise<SubmitResult> {
  const services = bookingServices();
  if (!services) return unavailable;
  const list = await headers();
  const visitorAddress = list.get("x-real-ip") ?? list.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  return handleBooking(input, meta, { ...services, visitorAddress });
}
