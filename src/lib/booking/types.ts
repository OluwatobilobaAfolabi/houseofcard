import type { BookingInput } from "./schema";

export type NewBooking = BookingInput & { requestId: string; estimate: number; visitor: string };
export type SavedBooking = NewBooking & { reference: string; createdAt: Date };
export type EmailResult = "sent" | "failed";

export type BookingStore = {
  /** Saves the booking, or finds it again if the same form was already sent. */
  save(booking: NewBooking): Promise<{ booking: SavedBooking; isNew: boolean }>;
  countRecent(visitor: string, since: Date): Promise<number>;
  recordEmails(requestId: string, result: { ownerEmail: EmailResult; guestEmail: EmailResult }): Promise<void>;
};

export type Mail = { to: string; replyTo: string; subject: string; text: string; html: string; key: string };
export type Mailer = (mail: Mail) => Promise<void>;
