import "server-only";
import { and, count, eq, gte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { bookings } from "@/db/schema";
import { newReference } from "./reference";
import type { BookingStore, SavedBooking } from "./types";

function connect(address: string) {
  const url = new URL(address);
  // Neon adds this setting, but this database library does not understand it.
  url.searchParams.delete("channel_binding");
  return drizzle(postgres(url.toString(), { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 10 }));
}

let db: ReturnType<typeof connect> | undefined;

type Row = typeof bookings.$inferSelect;
const toBooking = (row: Row): SavedBooking => ({ ...row, room: row.room as SavedBooking["room"] });

export function postgresStore(address: string): BookingStore {
  const client = (db ??= connect(address));
  return {
    async save(booking) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const [row] = await client.insert(bookings).values({ ...booking, reference: newReference() }).onConflictDoNothing().returning();
        if (row) return { booking: toBooking(row), isNew: true };
        const [existing] = await client.select().from(bookings).where(eq(bookings.requestId, booking.requestId));
        if (existing) return { booking: toBooking(existing), isNew: false };
        // Otherwise the reference was already taken, so try another one.
      }
      throw new Error("Could not create a booking reference");
    },
    async countRecent(visitor, since) {
      const [row] = await client.select({ n: count() }).from(bookings).where(and(eq(bookings.visitor, visitor), gte(bookings.createdAt, since)));
      return row?.n ?? 0;
    },
    async recordEmails(requestId, result) {
      await client.update(bookings).set(result).where(eq(bookings.requestId, requestId));
    },
  };
}
