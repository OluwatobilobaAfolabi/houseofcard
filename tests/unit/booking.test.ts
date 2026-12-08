import { beforeEach, describe, expect, it, vi } from "vitest";
import { estimate } from "@/lib/booking/price";
import { bookingSchema, MAX_NIGHTS, plusDays, todayInAbuja, type BookingInput } from "@/lib/booking/schema";
import { handleBooking } from "@/lib/booking/submit";
import type { BookingStore, Mail, NewBooking, SavedBooking } from "@/lib/booking/types";

const now = new Date("2026-12-03T10:00:00Z");
const today = "2026-12-03";
const good: BookingInput = {
  room: "new-york", checkIn: "2026-12-10", checkOut: "2026-12-13", guests: 4,
  name: "Ada Test", phone: "+234 800 000 0000", email: "ada@example.test", pickup: true, dropoff: false,
};
const errorsFor = (change: Partial<Record<keyof BookingInput, unknown>>) => {
  const result = bookingSchema(today).safeParse({ ...good, ...change });
  return result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.path[0]))];
};

describe("booking checks", () => {
  it("accepts a good request", () => expect(errorsFor({})).toEqual([]));
  it("accepts check-in today", () => expect(errorsFor({ checkIn: today })).toEqual([]));
  it.each([
    ["a past date", { checkIn: "2026-12-02" }, "checkIn"],
    ["a date over a year away", { checkIn: "2028-01-01", checkOut: "2028-01-02" }, "checkIn"],
    ["a date that does not exist", { checkIn: "2027-02-30" }, "checkIn"],
    ["check-out on the same day", { checkOut: "2026-12-10" }, "checkOut"],
    ["check-out before check-in", { checkOut: "2026-12-09" }, "checkOut"],
    ["a very long stay", { checkOut: plusDays(good.checkIn, MAX_NIGHTS + 1) }, "checkOut"],
    ["three guests in a studio", { room: "nevada", guests: 3 }, "guests"],
    ["six guests in an apartment", { guests: 6 }, "guests"],
    ["no guests", { guests: 0 }, "guests"],
    ["half a guest", { guests: 1.5 }, "guests"],
    ["an unknown room", { room: "florida" }, "room"],
    ["a bad email", { email: "ada@" }, "email"],
    ["a bad phone", { phone: "call me" }, "phone"],
    ["a short phone", { phone: "123" }, "phone"],
    ["a link as a name", { name: "Win at www.spam.test" }, "name"],
    ["an empty name", { name: " " }, "name"],
  ])("refuses %s", (_name, change, field) => expect(errorsFor(change)).toContain(field));

  it("shows date mistakes while other boxes are empty", () =>
    expect(errorsFor({ name: "", email: "", checkIn: "2026-12-01", checkOut: "2026-11-01" })).toEqual(expect.arrayContaining(["name", "email", "checkIn", "checkOut"])));

  it("uses the date in Abuja", () => expect(todayInAbuja(new Date("2026-12-03T23:30:00Z"))).toBe("2026-12-04"));
});

describe("price", () => {
  it("adds nights and airport trips", () => expect(estimate(good)).toMatchObject({ nights: 3, stay: 600_000, airport: 30_000, total: 630_000 }));
  it("is zero nights for dates in the wrong order", () => expect(estimate({ ...good, checkOut: "2026-12-01" }).nights).toBe(0));
});

describe("sending a request", () => {
  let rows: SavedBooking[];
  let mails: Mail[];
  let store: BookingStore;
  const meta = { requestId: "6f1c1f0e-8d0a-4f43-9a1e-2f1f5f1f7a10", website: "", openFor: 20_000 };
  const mailer = async (mail: Mail) => { mails.push(mail); };
  const send = (input: unknown = good, m: unknown = meta, extra = {}) =>
    handleBooking(input, m, { store, mailer, ownerAddress: "owner@example.test", secret: "s", visitorAddress: "1.2.3.4", now, ...extra });

  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    rows = []; mails = [];
    store = {
      save: vi.fn(async (booking: NewBooking) => {
        const existing = rows.find((row) => row.requestId === booking.requestId);
        if (existing) return { booking: existing, isNew: false };
        const row = { ...booking, reference: "HC-TEST23", createdAt: now };
        rows.push(row);
        return { booking: row, isNew: true };
      }),
      countRecent: vi.fn(async () => rows.length),
      recordEmails: vi.fn(async () => {}),
    };
  });

  it("saves, then emails the owner and the guest", async () => {
    expect(await send()).toEqual({ ok: true, reference: "HC-TEST23" });
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ estimate: 630_000 });
    expect(rows[0]!.visitor).not.toContain("1.2.3.4");
    expect(mails.map((mail) => mail.to)).toEqual(["owner@example.test", "ada@example.test"]);
    expect(mails[0]!.replyTo).toBe("ada@example.test");
    expect(mails[0]!.text).toContain("₦630,000");
    expect(mails[1]!.text).toContain("not confirmed yet");
  });
  it("counts the same form once", async () => {
    await send(); await send();
    expect(rows).toHaveLength(1);
    expect(mails).toHaveLength(2);
  });
  it("makes guest text safe in emails", async () => {
    await send({ ...good, name: "Ada & \"Co\"" });
    expect(mails[0]!.html).toContain("Ada &amp; &quot;Co&quot;");
  });
  it("refuses bad details", async () => {
    expect(await send({ ...good, room: "arizona", guests: 5 })).toMatchObject({ ok: false, fields: { guests: expect.any(String) } });
    expect(rows).toHaveLength(0);
  });
  it.each([
    ["robots that fill the hidden box", { ...meta, website: "spam" }],
    ["forms sent too quickly", { ...meta, openFor: 100 }],
    ["missing form details", null],
  ])("refuses %s", async (_name, m) => {
    expect((await send(good, m)).ok).toBe(false);
    expect(rows).toHaveLength(0);
  });
  it("limits requests from one visitor", async () => {
    store.countRecent = async () => 5;
    expect((await send()).ok).toBe(false);
    expect(rows).toHaveLength(0);
  });
  it("never claims success when saving fails", async () => {
    store.save = async () => { throw new Error("down"); };
    expect((await send()).ok).toBe(false);
    expect(mails).toHaveLength(0);
  });
  it("keeps the booking when email fails", async () => {
    expect((await send(good, meta, { mailer: async () => { throw new Error("down"); } })).ok).toBe(true);
    expect(store.recordEmails).toHaveBeenCalledWith(meta.requestId, { ownerEmail: "failed", guestEmail: "failed" });
  });
});
