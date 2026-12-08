"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { useForm, useWatch } from "react-hook-form";
import { getRoomFacts, roomFacts, type RoomSlug } from "@/content/room-facts";
import { site } from "@/content/site";
import { submitBooking } from "@/lib/booking/action";
import { estimate } from "@/lib/booking/price";
import { bookingSchema, isDate, MAX_DAYS_AHEAD, plusDays, todayInAbuja, type BookingInput } from "@/lib/booking/schema";
import { naira } from "@/lib/money";
import { PICK_ROOM } from "@/lib/pick-room";
import { guestLabel } from "@/lib/room-text";
import { Price } from "./price";

const never = () => () => {};
/** The date is read in the browser, because the page itself may have been built earlier. */
const useToday = () => useSyncExternalStore(never, () => todayInAbuja(), () => "");

const apartments = roomFacts.filter((room) => room.kind === "apartment");
const studios = roomFacts.filter((room) => room.kind === "studio");

function newId() {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40;
  bytes[8] = (bytes[8]! & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}

type Sent = { reference: string; room: string };

export function BookingForm({ fixedRoom }: { fixedRoom?: RoomSlug }) {
  const id = useId();
  const today = useToday();
  const opened = useRef(0);
  const attempt = useRef({ details: "", requestId: "" });
  const trap = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLDivElement>(null);
  const [problem, setProblem] = useState("");
  const [sent, setSent] = useState<Sent | null>(null);

  const { register, handleSubmit, control, setValue, getValues, setError, reset, formState: { errors, isSubmitting } } = useForm<BookingInput>({
    // Made fresh each time, so a page left open overnight uses the right day.
    resolver: (values, context, options) => zodResolver(bookingSchema(todayInAbuja()))(values, context, options),
    mode: "onTouched",
    defaultValues: { room: fixedRoom ?? "new-york", checkIn: "", checkOut: "", guests: 2, name: "", phone: "", email: "", pickup: false, dropoff: false },
  });

  const values = useWatch({ control });
  const room = getRoomFacts(values.room ?? "new-york") ?? roomFacts[0]!;
  const sum = estimate({
    room: room.slug, checkIn: values.checkIn ?? "", checkOut: values.checkOut ?? "",
    pickup: !!values.pickup, dropoff: !!values.dropoff,
  });

  useEffect(() => { opened.current = performance.now(); }, []);
  useEffect(() => { if (sent) thanks.current?.focus(); }, [sent]);

  const keepGuestsInRoom = (slug: string) => {
    const limit = getRoomFacts(slug)?.sleeps ?? 1;
    if (getValues("guests") > limit) setValue("guests", limit, { shouldValidate: true });
  };

  useEffect(() => {
    if (fixedRoom) return;
    const onPick = (event: Event) => {
      const slug = (event as CustomEvent<RoomSlug>).detail;
      setSent(null);
      setValue("room", slug, { shouldDirty: true });
      const limit = getRoomFacts(slug)?.sleeps ?? 1;
      if (getValues("guests") > limit) setValue("guests", limit, { shouldValidate: true });
    };
    window.addEventListener(PICK_ROOM, onPick);
    return () => window.removeEventListener(PICK_ROOM, onPick);
  }, [fixedRoom, getValues, setValue]);

  const send = async (data: BookingInput) => {
    setProblem("");
    // Sending the same details again counts as one request, even if the first reply got lost.
    const details = JSON.stringify(data);
    if (attempt.current.details !== details) attempt.current = { details, requestId: newId() };
    try {
      const result = await submitBooking(data, {
        requestId: attempt.current.requestId,
        website: trap.current?.value ?? "",
        openFor: performance.now() - opened.current,
      });
      if (result.ok) {
        setSent({ reference: result.reference, room: getRoomFacts(data.room)?.name ?? "" });
        attempt.current = { details: "", requestId: "" };
        reset({ ...data, checkIn: "", checkOut: "", pickup: false, dropoff: false });
        return;
      }
      setProblem(result.message);
      for (const [name, message] of Object.entries(result.fields ?? {})) {
        setError(name as keyof BookingInput, { message });
      }
    } catch {
      setProblem(`Your request did not go through. Check your internet and try again, or email ${site.email}.`);
    }
  };

  if (sent) {
    return (
      <div ref={thanks} tabIndex={-1} role="status" className="flex w-full flex-col items-center gap-4 py-6 text-center outline-none!">
        <p className="font-display text-xl font-semibold text-gold-bright">Thank you. Your request for {sent.room} has been received.</p>
        <p className="leading-[1.7] text-cream-2">Your reference is <strong className="whitespace-nowrap text-cream">{sent.reference}</strong>. Your stay is not confirmed yet. We will check the dates and contact you. Nothing has been charged.</p>
        <button type="button" onClick={() => setSent(null)} className="text-link">Make another request</button>
      </div>
    );
  }

  const field = (name: keyof BookingInput) => ({
    id: `${id}-${name}`,
    className: "field-input",
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${id}-${name}-error` : undefined,
  });
  const label = (name: keyof BookingInput, text: string) => <label htmlFor={`${id}-${name}`} className="field-label">{text}</label>;
  const error = (name: keyof BookingInput) =>
    errors[name]?.message ? <p id={`${id}-${name}-error`} className="field-error">{errors[name].message}</p> : null;

  const roomField = register("room", { onChange: (e: React.ChangeEvent<HTMLSelectElement>) => keepGuestsInRoom(e.target.value) });
  const lastDay = today && plusDays(today, MAX_DAYS_AHEAD);
  const firstCheckOut = values.checkIn && isDate(values.checkIn) ? plusDays(values.checkIn, 1) : today && plusDays(today, 1);
  const grid = fixedRoom
    ? "grid-cols-[repeat(auto-fit,minmax(min(130px,100%),1fr))] gap-x-4 gap-y-5"
    : "grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-x-7 gap-y-[22px]";

  return (
    <form noValidate onSubmit={handleSubmit(send)} aria-label="Booking request" className={`mt-2 grid w-full text-left ${grid}`}>
      <div className="field">{label("checkIn", "Check-in")}<input type="date" min={today || undefined} max={lastDay || undefined} {...register("checkIn")} {...field("checkIn")} />{error("checkIn")}</div>
      <div className="field">{label("checkOut", "Check-out")}<input type="date" min={firstCheckOut || undefined} {...register("checkOut")} {...field("checkOut")} />{error("checkOut")}</div>
      <div className={`field ${fixedRoom ? "col-span-full" : ""}`}>
        {label("guests", `Guests (up to ${room.sleeps})`)}
        <select {...register("guests", { valueAsNumber: true })} {...field("guests")}>
          {Array.from({ length: room.sleeps }, (_, i) => <option key={i + 1} value={i + 1}>{guestLabel(i + 1)}</option>)}
        </select>
        {error("guests")}
      </div>
      {!fixedRoom && (
        <div className="field">
          {label("room", "Room")}
          <select {...roomField} {...field("room")}>
            <optgroup label="Two-Bedroom Apartments · sleeps 5">{apartments.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</optgroup>
            <optgroup label="Studios · sleeps 2">{studios.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</optgroup>
          </select>
          {error("room")}
        </div>
      )}
      <div className={`field ${fixedRoom ? "col-span-full" : ""}`}>{label("name", "Full name")}<input type="text" autoComplete="name" {...register("name")} {...field("name")} />{error("name")}</div>
      <div className={`field ${fixedRoom ? "col-span-full" : ""}`}>{label("phone", "Phone")}<input type="tel" autoComplete="tel" {...register("phone")} {...field("phone")} />{error("phone")}</div>
      <div className="field col-span-full">{label("email", "Email")}<input type="email" autoComplete="email" {...register("email")} {...field("email")} />{error("email")}</div>

      <fieldset className="col-span-full flex flex-col gap-1 border-y border-gold-line/25 py-4">
        <legend className="field-label float-left">Extras</legend>
        <label className="clear-both flex min-h-11 cursor-pointer items-center gap-3 text-[15px]"><input type="checkbox" {...register("pickup")} className="size-[18px] shrink-0 accent-[#c9973a]" />Add airport pick-up: {naira(site.airportTrip)}</label>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]"><input type="checkbox" {...register("dropoff")} className="size-[18px] shrink-0 accent-[#c9973a]" />Add airport drop-off: {naira(site.airportTrip)}</label>
        <p className="text-[13px] leading-relaxed text-muted">Paid a day before arrival · per trip or both · Free parking (included)</p>
      </fieldset>

      <div aria-live="polite" className="col-span-full empty:hidden">
        {sum.nights > 0 && (
          <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <span className="text-sm text-muted">Estimated total for {sum.nights} {sum.nights === 1 ? "night" : "nights"}{sum.trips > 0 && `, with ${sum.trips} airport ${sum.trips === 1 ? "trip" : "trips"}`}</span>
            <span className="font-display text-2xl font-semibold text-gold"><Price amount={sum.total} /></span>
          </p>
        )}
      </div>

      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>Leave this empty<input ref={trap} type="text" name="company-site" tabIndex={-1} autoComplete="off" /></label>
      </div>

      <p className="col-span-full text-[13px] leading-[1.7] text-muted">
        No smoking (minimum {naira(site.smokingPenalty)} penalty) · Guests are liable for damage · Check-out includes an inspection · All payments are non-refundable. By booking you agree to the{" "}
        <Link href="/house-rules" target="_blank" className="underline underline-offset-2">House Rules<span className="sr-only"> (opens in a new tab)</span></Link>.
      </p>

      <p role="alert" className="field-error col-span-full empty:hidden">{problem}</p>
      <button type="submit" disabled={isSubmitting} className="btn btn-gold col-span-full min-h-[58px] text-sm tracking-[0.18em]">{isSubmitting ? "Sending…" : "Book your stay"}</button>
      <p className="col-span-full text-center text-[13px] leading-[1.6] text-muted">This sends a request. We will contact you to confirm. Nothing is charged now.</p>
    </form>
  );
}
