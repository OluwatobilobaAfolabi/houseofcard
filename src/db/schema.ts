import { boolean, date, index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const bookings = pgTable("bookings", {
  id: uuid().primaryKey().defaultRandom(),
  /** Stops the same form being saved twice */
  requestId: uuid("request_id").notNull().unique(),
  reference: text().notNull().unique(),
  /** new, confirmed or declined. The owner decides. */
  status: text().notNull().default("new"),
  room: text().notNull(),
  checkIn: date("check_in").notNull(),
  checkOut: date("check_out").notNull(),
  guests: integer().notNull(),
  name: text().notNull(),
  phone: text().notNull(),
  email: text().notNull(),
  pickup: boolean().notNull(),
  dropoff: boolean().notNull(),
  /** Estimated total in naira when the request was sent */
  estimate: integer().notNull(),
  /** Scrambled visitor address, used only to limit spam */
  visitor: text().notNull(),
  ownerEmail: text("owner_email").notNull().default("pending"),
  guestEmail: text("guest_email").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("bookings_visitor_created").on(table.visitor, table.createdAt)]);
