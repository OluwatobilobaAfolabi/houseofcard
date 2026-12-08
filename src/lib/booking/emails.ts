import { format, parseISO } from "date-fns";
import { getRoomFacts, kindLabel } from "@/content/room-facts";
import { site } from "@/content/site";
import { naira } from "@/lib/money";
import { guestLabel } from "@/lib/room-text";
import { estimate } from "./price";
import type { Mail, SavedBooking } from "./types";

const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const longDate = (date: string) => format(parseISO(date), "EEEE d MMMM yyyy");

function stayRows(b: SavedBooking): [string, string][] {
  const room = getRoomFacts(b.room);
  const sum = estimate(b);
  const airport = [b.pickup && "pick-up", b.dropoff && "drop-off"].filter(Boolean).join(" and ") || "None";
  return [
    ["Reference", b.reference],
    ["Room", room ? `${room.name} (${kindLabel[room.kind]})` : b.room],
    ["Check-in", longDate(b.checkIn)],
    ["Check-out", longDate(b.checkOut)],
    ["Nights", String(sum.nights)],
    ["Guests", guestLabel(b.guests)],
    ["Airport trips", airport],
    ["Estimated total", naira(b.estimate)],
  ];
}

function layout(title: string, intro: string[], rows: [string, string][], outro: string[]) {
  const text = [title, "", ...intro, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", ...outro].join("\n");
  const p = (line: string) => `<p style="margin:0 0 14px;line-height:1.6">${escape(line)}</p>`;
  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:24px;background:#f4f1ea;font-family:Arial,sans-serif;color:#1b1a17">
<div style="max-width:560px;margin:0 auto;padding:28px;background:#fff;border-top:4px solid #c9973a">
<h1 style="margin:0 0 18px;font-family:Georgia,serif;font-size:24px">${escape(title)}</h1>
${intro.map(p).join("")}
<table role="presentation" style="width:100%;margin:8px 0 20px;border-collapse:collapse">
${rows.map(([k, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #e6e0d2;color:#6b6558;white-space:nowrap;vertical-align:top">${escape(k)}</td><td style="padding:8px 0;border-bottom:1px solid #e6e0d2"><strong>${escape(v)}</strong></td></tr>`).join("")}
</table>
${outro.map(p).join("")}
</div></body></html>`;
  return { text, html };
}

export function ownerMail(b: SavedBooking, to: string): Mail {
  const room = getRoomFacts(b.room)?.name ?? b.room;
  return {
    to, replyTo: b.email, key: `${b.requestId}-owner`,
    subject: `New booking request ${b.reference}: ${room}, ${longDate(b.checkIn)}`,
    ...layout("New booking request",
      ["A guest would like to stay. Nothing is confirmed until you reply to them."],
      [...stayRows(b), ["Guest", b.name], ["Phone", b.phone], ["Email", b.email]],
      ["Reply to this email to answer the guest."]),
  };
}

export function guestMail(b: SavedBooking): Mail {
  return {
    to: b.email, replyTo: site.email, key: `${b.requestId}-guest`,
    subject: `We received your booking request ${b.reference}`,
    ...layout("We received your request",
      [`Hello ${b.name},`, "Thank you for choosing us. Your booking is not confirmed yet. We will check the dates and contact you. Nothing has been charged."],
      stayRows(b),
      [`Address: ${site.address}`, `Questions? Reply to this email, or write to ${site.email}.`, "If you did not ask for this, you can ignore this email."]),
  };
}
