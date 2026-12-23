import { DEALS_VISIT } from "@/lib/content";
import type { BookingSettings } from "@/lib/cms/schema";

const DEFAULT_SETTINGS: BookingSettings = {
  slots: [...DEALS_VISIT.slots],
  leadMinutes: 60,
  monthsAhead: 6,
  durationMinutes: DEALS_VISIT.durationMinutes,
  place: DEALS_VISIT.place,
  timezoneLabel: DEALS_VISIT.timezone.label,
  utcOffsetMinutes: DEALS_VISIT.timezone.utcOffsetMinutes,
};

/**
 * Booking a visit (card 01 of the deals section) and the enquiry drawer's submit.
 *
 * Both post to /api/enquiry, which emails the team and adds a row to the Google Sheet (see
 * src/lib/enquiries.ts and docs/enquiries-setup.md; wired on 2026-12-23). They resolve once the
 * server confirms and throw otherwise, which the forms show as their failure line beside the phone
 * and WhatsApp links. `visitIcs` builds the calendar file the booking confirmation offers.
 *
 * All dates handed in carry the property's wall-clock time in their local fields (see the note on
 * time in BookVisit.tsx); `slot` is "HH:MM" in that same zone.
 */

/** Post a submission; throws with the server's reason when it is not accepted. */
async function submit(body: Record<string, string>): Promise<void> {
  const response = await fetch("/api/enquiry", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...body, page: location.pathname }),
  });
  if (!response.ok) {
    const reply = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(reply?.error ?? `HTTP ${response.status}`);
  }
}

/** "2026-12-24" from a date's local fields (the property's wall clock, see above). */
const localDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export interface VisitRequest {
  date: Date;
  slot: string;
  name: string;
  email: string;
  phone: string;
  /** The property being visited, e.g. "Palm Villa, Palm Jumeirah". */
  property?: string;
  /** e.g. "GST (UTC+4)". */
  timezone?: string;
  /** The honeypot field's value (empty for people). */
  website?: string;
}

export async function bookVisit(request: VisitRequest): Promise<void> {
  await submit({
    kind: "visit",
    name: request.name,
    email: request.email,
    phone: request.phone,
    interest: "",
    message: "",
    subject: request.property ?? "",
    visitDate: localDay(request.date),
    visitTime: request.slot,
    timezone: request.timezone ?? "",
    website: request.website ?? "",
  });
}

export interface EnquiryRequest {
  name: string;
  email: string;
  phone: string;
  /** "Buy" | "Rent" | "Invest" | "Sell", or "" when none was chosen. */
  interest: string;
  message: string;
  /** What the visitor was looking at when they opened the drawer (a category, a service, "Price list"). */
  subject?: string;
  /** The honeypot field's value (empty for people). */
  website?: string;
}

export async function sendEnquiry(request: EnquiryRequest): Promise<void> {
  await submit({
    kind: "enquiry",
    name: request.name,
    email: request.email,
    phone: request.phone,
    interest: request.interest,
    message: request.message,
    subject: request.subject ?? "",
    website: request.website ?? "",
  });
}

const pad = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;

/** The instant a slot starts, converting the property's wall-clock time to UTC with its fixed offset. */
export function slotInstant(date: Date, slot: string, utcOffsetMinutes = DEFAULT_SETTINGS.utcOffsetMinutes): Date {
  const [h, m] = slot.split(":").map(Number);
  return new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate(), 0, h * 60 + m - utcOffsetMinutes));
}

/** RFC 5545 text escaping for a single property value. */
const escapeText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");

export function visitIcs({ date, slot, name, settings = DEFAULT_SETTINGS }: Pick<VisitRequest, "date" | "slot" | "name"> & { settings?: BookingSettings }): string {
  const start = slotInstant(date, slot, settings.utcOffsetMinutes);
  const end = new Date(start.getTime() + settings.durationMinutes * 60000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ArcSphere Studio//Visit//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${stamp(start)}-visit@arcsphere.studio`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${escapeText(DEALS_VISIT.booked.calendarTitle)}`,
    `LOCATION:${escapeText(settings.place)}`,
    `DESCRIPTION:${escapeText(`Visit booked for ${name}. Times are ${settings.timezoneLabel} (UTC${settings.utcOffsetMinutes >= 0 ? "+" : "-"}${Math.abs(settings.utcOffsetMinutes) / 60}).`)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n") + "\r\n";
}
