import "server-only";

/* ------------------------------------------------------------------------------------------------
 * Enquiries and visit requests, server side (POST /api/enquiry).
 *
 * Added on 2026-12-23 at the client's request (email of 2026-12-21, §2 and §11): every enquiry is
 * emailed to the team and kept as a row in a Google Sheet. Both are done by one Google Apps Script
 * attached to the sheet (integrations/google-apps-script/enquiries.gs; set-up in
 * docs/enquiries-setup.md), so the site needs no mail server and no Google credentials:
 *
 *   ENQUIRY_WEBHOOK_URL     the script's web-app URL (https://script.google.com/macros/s/.../exec)
 *   ENQUIRY_WEBHOOK_SECRET  a shared secret; the script refuses any request without it
 *
 * Both are read on the server only. The browser never learns the URL or the secret.
 *
 * Nothing is stored here (the host's file system is read-only on Vercel): an enquiry the script does
 * not confirm is reported to the visitor as a failure, so it is never lost silently.
 * ---------------------------------------------------------------------------------------------- */

export type EnquiryKind = "enquiry" | "visit";

/** What the script receives, every value a plain, length-limited string. */
export interface EnquiryRecord {
  kind: EnquiryKind;
  name: string;
  email: string;
  phone: string;
  /** "Buy" | "Rent" | "Invest" | "Sell" | "" */
  interest: string;
  message: string;
  /** What the visitor was looking at ("Residential", "Property Sales", a property). */
  subject: string;
  /** Visit requests: the property's local date (YYYY-MM-DD), time (HH:MM) and zone. */
  visitDate: string;
  visitTime: string;
  timezone: string;
  /** The page the form was sent from (path only). */
  page: string;
  /** When the server received it, ISO 8601 UTC. */
  receivedAt: string;
}

const INTERESTS = new Set(["", "Buy", "Rent", "Invest", "Sell"]);
const LIMITS = { name: 120, email: 200, phone: 40, message: 5000, subject: 200, timezone: 60, page: 300 } as const;

/** One line: no control characters (so nothing can break an email header), trimmed and capped. */
const line = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");
/** Several lines: keeps line breaks, drops other control characters, caps the length. */
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, " ").trim().slice(0, max) : "");

export type Checked = { ok: true; record: EnquiryRecord } | { ok: false; error: string };

/** Validate a submission from the browser. Mirrors the forms' own checks, plus types and lengths. */
export function checkSubmission(body: unknown, now = new Date()): Checked {
  if (!body || typeof body !== "object") return { ok: false, error: "Malformed request" };
  const b = body as Record<string, unknown>;
  const kind = b.kind === "visit" ? "visit" : b.kind === "enquiry" ? "enquiry" : null;
  if (!kind) return { ok: false, error: "Malformed request" };

  const name = line(b.name, LIMITS.name);
  const email = line(b.email, LIMITS.email);
  const phone = line(b.phone, LIMITS.phone);
  if (!name) return { ok: false, error: "Enter your name" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: "Enter a valid email address" };
  if (phone && (phone.replace(/\D/g, "").length < 6 || !/^[\d\s()+\-./]+$/.test(phone))) return { ok: false, error: "Enter a valid phone number" };

  const interest = line(b.interest, 10);
  if (!INTERESTS.has(interest)) return { ok: false, error: "Malformed request" };

  let visitDate = "";
  let visitTime = "";
  if (kind === "visit") {
    visitDate = line(b.visitDate, 10);
    visitTime = line(b.visitTime, 5);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(visitDate) || Number.isNaN(Date.parse(`${visitDate}T00:00:00Z`))) return { ok: false, error: "Choose a day" };
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(visitTime)) return { ok: false, error: "Choose a time" };
  }

  const page = line(b.page, LIMITS.page);
  return {
    ok: true,
    record: {
      kind,
      name,
      email,
      phone,
      interest,
      message: text(b.message, LIMITS.message),
      subject: line(b.subject, LIMITS.subject),
      visitDate,
      visitTime,
      timezone: kind === "visit" ? line(b.timezone, LIMITS.timezone) : "",
      // a path on this site only, never a full URL someone typed in
      page: page.startsWith("/") ? page : "",
      receivedAt: now.toISOString(),
    },
  };
}

/** Whether the server has been given the script's URL and secret. */
export function deliveryConfigured(): boolean {
  return !!process.env.ENQUIRY_WEBHOOK_URL && !!process.env.ENQUIRY_WEBHOOK_SECRET;
}

/** How long to wait for the script, which can take a few seconds when it has been idle. */
const TIMEOUT_MS = 15_000;

/**
 * Hand the record to the Apps Script. Resolves when the script confirms (`{"ok":true}`); throws
 * otherwise. Apps Script answers a POST with a redirect to its output, which fetch follows.
 */
export async function deliver(record: EnquiryRecord): Promise<void> {
  const url = process.env.ENQUIRY_WEBHOOK_URL;
  const secret = process.env.ENQUIRY_WEBHOOK_SECRET;
  if (!url || !secret) throw new Error("Enquiry delivery is not configured");
  // The deployed web-app URL (not the editor's /edit or the test /dev link), or a local stand-in for testing.
  if (!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url) && !/^http:\/\/(127\.0\.0\.1|localhost):\d+\//.test(url)) {
    throw new Error("ENQUIRY_WEBHOOK_URL must be a Google Apps Script web-app URL ending in /exec");
  }
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ secret, record }),
    redirect: "follow",
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const reply = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;
  if (!response.ok || !reply?.ok) {
    throw new Error(`The enquiry script did not confirm (HTTP ${response.status}${reply?.error ? `: ${reply.error}` : ""})`);
  }
}

/* ----------------------------------- rate limit ---------------------------------------------- */

/** At most this many submissions per address per window: generous for a person, a wall for a bot. */
const MAX_PER_WINDOW = 6;
const WINDOW_MS = 10 * 60_000;
const recent = new Map<string, number[]>();

/** Records a submission and says whether it is within the limit. Per server instance only. */
export function withinRateLimit(address: string, now = Date.now()): boolean {
  if (process.env.NODE_ENV !== "production" && (address === "local" || address === "::1" || address === "127.0.0.1")) return true;
  const times = (recent.get(address) ?? []).filter((t) => now - t < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) {
    recent.set(address, times);
    return false;
  }
  times.push(now);
  recent.set(address, times);
  if (recent.size > 5000) for (const [k, v] of recent) if (v.every((t) => now - t >= WINDOW_MS)) recent.delete(k);
  return true;
}
