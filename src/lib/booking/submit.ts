import { createHmac } from "node:crypto";
import { z } from "zod";
import { site } from "@/content/site";
import { guestMail, ownerMail } from "./emails";
import { estimate } from "./price";
import { bookingSchema, metaSchema, todayInAbuja, type BookingInput } from "./schema";
import type { BookingStore, EmailResult, Mailer } from "./types";

export type SubmitResult =
  | { ok: true; reference: string }
  | { ok: false; message: string; fields?: Partial<Record<keyof BookingInput, string>> };

const MIN_OPEN_MS = 2_000;
const MAX_PER_HOUR = 5;

export const unavailable: SubmitResult = {
  ok: false,
  message: `We could not save your request, so nothing was booked. Please email ${site.email}.`,
};

type Deps = { store: BookingStore; mailer: Mailer; ownerAddress: string; secret: string; visitorAddress: string; now?: Date };

/** Checks a booking request, saves it, then emails the owner and the guest. */
export async function handleBooking(raw: unknown, rawMeta: unknown, deps: Deps): Promise<SubmitResult> {
  const now = deps.now ?? new Date();

  const meta = metaSchema.safeParse(rawMeta);
  if (!meta.success || meta.data.website !== "") return unavailable;
  if (meta.data.openFor < MIN_OPEN_MS) return { ok: false, message: "That was very quick. Please check your details and send again." };

  const parsed = bookingSchema(todayInAbuja(now)).safeParse(raw);
  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors as Partial<Record<keyof BookingInput, string[]>>;
    const fields = Object.fromEntries(Object.entries(errors).map(([name, list]) => [name, list?.[0]]));
    return { ok: false, message: "Please fix the boxes marked below.", fields };
  }

  const booking = parsed.data;
  const visitor = createHmac("sha256", deps.secret).update(deps.visitorAddress).digest("hex");

  let saved;
  try {
    const recent = await deps.store.countRecent(visitor, new Date(now.getTime() - 60 * 60 * 1000));
    if (recent >= MAX_PER_HOUR) {
      return { ok: false, message: `You have sent several requests in the last hour. Please wait, or email ${site.email}.` };
    }
    saved = await deps.store.save({ ...booking, requestId: meta.data.requestId, visitor, estimate: estimate(booking).total });
  } catch (error) {
    console.error("Booking could not be saved", error);
    return unavailable;
  }

  // The booking is safe now. A failed email is recorded, but does not lose it.
  if (saved.isNew) {
    const [owner, guest] = await Promise.allSettled([
      deps.mailer(ownerMail(saved.booking, deps.ownerAddress)),
      deps.mailer(guestMail(saved.booking)),
    ]);
    const status = (result: PromiseSettledResult<void>): EmailResult => (result.status === "fulfilled" ? "sent" : "failed");
    for (const result of [owner, guest]) {
      if (result.status === "rejected") console.error(`Booking ${saved.booking.reference}: an email was not sent`, result.reason);
    }
    await deps.store.recordEmails(meta.data.requestId, { ownerEmail: status(owner), guestEmail: status(guest) })
      .catch((error: unknown) => console.error("Could not record email results", error));
  }
  return { ok: true, reference: saved.booking.reference };
}
