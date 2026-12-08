import "server-only";
import { Resend } from "resend";
import { site } from "@/content/site";
import { fileMailer, fileStore } from "./store-file";
import { postgresStore } from "./store-postgres";
import type { BookingStore, Mailer } from "./types";

type Services = { store: BookingStore; mailer: Mailer; ownerAddress: string; secret: string };

/** Test storage is allowed on your own computer, and never on the live site. */
const testAllowed = () =>
  !process.env.VERCEL && (process.env.NODE_ENV !== "production" || process.env.BOOKING_TEST_STORE === "1");

/**
 * Picks the real database and email, or the test ones.
 * Returns null when a live site is missing a setting, so it can never pretend a booking was saved.
 */
export function bookingServices(): Services | null {
  const { DATABASE_URL, RESEND_API_KEY, BOOKING_FROM_EMAIL, BOOKING_NOTIFY_EMAIL, BOOKING_HASH_SECRET } = process.env;

  if (DATABASE_URL && RESEND_API_KEY && BOOKING_FROM_EMAIL && BOOKING_NOTIFY_EMAIL && BOOKING_HASH_SECRET) {
    return {
      store: postgresStore(DATABASE_URL),
      mailer: resendMailer(RESEND_API_KEY, BOOKING_FROM_EMAIL),
      ownerAddress: BOOKING_NOTIFY_EMAIL,
      secret: BOOKING_HASH_SECRET,
    };
  }
  if (testAllowed()) return { store: fileStore, mailer: fileMailer, ownerAddress: "owner@example.test", secret: "test" };

  console.error("Booking request refused: a database, email or BOOKING_HASH_SECRET setting is missing.");
  return null;
}

function resendMailer(key: string, from: string): Mailer {
  const resend = new Resend(key);
  return async (mail) => {
    const { error } = await resend.emails.send(
      { from: `${site.name} <${from}>`, to: mail.to, replyTo: mail.replyTo, subject: mail.subject, text: mail.text, html: mail.html },
      { idempotencyKey: mail.key },
    );
    if (error) throw new Error(error.message);
  };
}
