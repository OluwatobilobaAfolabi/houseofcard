import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { newReference } from "./reference";
import type { BookingStore, EmailResult, Mailer, SavedBooking } from "./types";

type Row = Omit<SavedBooking, "createdAt"> & { createdAt: string; status: string; ownerEmail: string; guestEmail: string };

const folder = () => path.join(/*turbopackIgnore: true*/ process.cwd(), process.env.BOOKING_TEST_DIR ?? ".data");

async function read<T>(name: string): Promise<T[]> {
  const text = await readFile(path.join(/*turbopackIgnore: true*/ folder(), name), "utf8").catch(() => "[]");
  return JSON.parse(text) as T[];
}

async function write(name: string, rows: unknown[]) {
  await mkdir(folder(), { recursive: true });
  const file = path.join(/*turbopackIgnore: true*/ folder(), name);
  await writeFile(`${file}.tmp`, JSON.stringify(rows, null, 2));
  await rename(`${file}.tmp`, file);
}

// One change at a time, so two bookings never overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const result = queue.then(work, work);
  queue = result.catch(() => undefined);
  return result;
}

const toBooking = (row: Row): SavedBooking => ({ ...row, createdAt: new Date(row.createdAt) });

/** Test storage for your own computer. */
export const fileStore: BookingStore = {
  save: (booking) => inTurn(async () => {
    const rows = await read<Row>("bookings.json");
    const existing = rows.find((row) => row.requestId === booking.requestId);
    if (existing) return { booking: toBooking(existing), isNew: false };
    const row: Row = { ...booking, reference: newReference(), createdAt: new Date().toISOString(), status: "new", ownerEmail: "pending", guestEmail: "pending" };
    await write("bookings.json", [...rows, row]);
    return { booking: toBooking(row), isNew: true };
  }),
  countRecent: async (visitor, since) => {
    const rows = await read<Row>("bookings.json");
    return rows.filter((row) => row.visitor === visitor && new Date(row.createdAt) >= since).length;
  },
  recordEmails: (requestId, result: { ownerEmail: EmailResult; guestEmail: EmailResult }) => inTurn(async () => {
    const rows = await read<Row>("bookings.json");
    await write("bookings.json", rows.map((row) => (row.requestId === requestId ? { ...row, ...result } : row)));
  }),
};

/** Keeps test emails in a file instead of sending them. */
export const fileMailer: Mailer = (mail) => inTurn(async () => {
  const rows = await read<unknown>("outbox.json");
  await write("outbox.json", [...rows, { ...mail, at: new Date().toISOString() }]);
});
