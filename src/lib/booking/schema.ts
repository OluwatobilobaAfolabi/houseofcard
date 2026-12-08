import { addDays, differenceInCalendarDays, format, isValid, parseISO } from "date-fns";
import { z } from "zod";
import { getRoomFacts, roomSlugs } from "@/content/room-facts";

export const MAX_NIGHTS = 90;
export const MAX_DAYS_AHEAD = 365;

/** Today's date in Abuja, like 2026-12-03 */
export const todayInAbuja = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

export const plusDays = (date: string, days: number) => format(addDays(parseISO(date), days), "yyyy-MM-dd");

export const isDate = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && isValid(parseISO(text));

export const countNights = (checkIn: string, checkOut: string) =>
  isDate(checkIn) && isDate(checkOut) ? differenceInCalendarDays(parseISO(checkOut), parseISO(checkIn)) : 0;

const date = (message: string) => z.string().refine(isDate, message);
const digits = (text: string) => text.replace(/\D/g, "").length;

// Names go into emails, so links and line breaks are refused.
const safeName = z.string().trim().min(2, "Enter your full name.").max(80, "Use a shorter name.")
  .regex(/^[^\r\n\t<>]*$/, "Remove symbols from your name.")
  .refine((name) => !/https?:|:\/\/|www\.|\.(com|net|org|ru|cn|ng|io)\b/i.test(name), "Enter a name without links.");

const fields = z.object({
  room: z.enum(roomSlugs, "Choose a room."),
  checkIn: date("Choose a check-in date."),
  checkOut: date("Choose a check-out date."),
  guests: z.number("Choose the number of guests.").int().min(1, "Choose the number of guests.").max(10),
  name: safeName,
  phone: z.string().trim().max(25, "Check your phone number.")
    .regex(/^[+\d][\d\s().-]*$/, "Enter your phone number, using digits only.")
    .refine((text) => digits(text) >= 7 && digits(text) <= 15, "Check your phone number."),
  email: z.email("Enter your email address, like name@example.com.").trim().max(120),
  pickup: z.boolean(),
  dropoff: z.boolean(),
});

export type BookingInput = z.infer<typeof fields>;

/** Lets the date and guest checks run even while other boxes still have mistakes. */
const ready = (...names: (keyof BookingInput)[]) => {
  const part = fields.pick(Object.fromEntries(names.map((n) => [n, true])) as Record<keyof BookingInput, true>);
  return ({ value }: { value: unknown }) => part.safeParse(value).success;
};

export const bookingSchema = (today: string) =>
  fields
    .refine((b) => b.checkIn >= today, {
      path: ["checkIn"], error: "Choose today or a later date.", when: ready("checkIn"),
    })
    .refine((b) => b.checkIn <= plusDays(today, MAX_DAYS_AHEAD), {
      path: ["checkIn"], error: "Choose a date within the next year.", when: ready("checkIn"),
    })
    .refine((b) => b.checkOut > b.checkIn, {
      path: ["checkOut"], error: "Check-out must be after check-in.", when: ready("checkIn", "checkOut"),
    })
    .refine((b) => countNights(b.checkIn, b.checkOut) <= MAX_NIGHTS, {
      path: ["checkOut"], error: `For stays over ${MAX_NIGHTS} nights, please email us.`, when: ready("checkIn", "checkOut"),
    })
    .refine((b) => b.guests <= (getRoomFacts(b.room)?.sleeps ?? 0), {
      path: ["guests"], error: "That is too many guests for this room.", when: ready("room", "guests"),
    });

/** Sent along with the form. Guests never see these. */
export const metaSchema = z.object({
  requestId: z.uuid(),
  /** A hidden box that only robots fill in */
  website: z.string().max(200),
  /** How long the form was open, in milliseconds */
  openFor: z.number().nonnegative(),
});

export type BookingMeta = z.infer<typeof metaSchema>;
