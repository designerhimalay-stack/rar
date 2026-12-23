import { clientAddress, sameOrigin } from "@/lib/cms/auth";
import { checkSubmission, deliver, deliveryConfigured, withinRateLimit } from "@/lib/enquiries";

const NO_STORE = { "cache-control": "no-store" };
/** A real enquiry is a few KB at most (the message is capped at 5,000 characters). */
const MAX_BODY = 16 * 1024;

/**
 * An enquiry or a visit request from the site's forms (src/lib/booking.ts). Checked, then handed to
 * the Google Apps Script that emails the team and adds a row to the sheet (src/lib/enquiries.ts).
 */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ error: "Refused" }, { status: 403, headers: NO_STORE });

  const raw = await request.text().catch(() => "");
  if (raw.length > MAX_BODY) return Response.json({ error: "Too large" }, { status: 413, headers: NO_STORE });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "Malformed request" }, { status: 400, headers: NO_STORE });
  }

  // The honeypot: a field people never see. A bot that fills it is told all went well and nothing is sent.
  if (body && typeof body === "object" && typeof (body as { website?: unknown }).website === "string" && (body as { website: string }).website.trim()) {
    return Response.json({ ok: true }, { headers: NO_STORE });
  }

  if (!withinRateLimit(clientAddress(request))) {
    return Response.json({ error: "Too many messages from this connection. Please try again in a few minutes, or call or WhatsApp us." }, { status: 429, headers: NO_STORE });
  }

  const checked = checkSubmission(body);
  if (!checked.ok) return Response.json({ error: checked.error }, { status: 400, headers: NO_STORE });

  if (!deliveryConfigured()) {
    // Never pretend in production: the visitor is told it failed and offered the phone and WhatsApp.
    if (process.env.NODE_ENV === "production") {
      console.error("[enquiry] ENQUIRY_WEBHOOK_URL and ENQUIRY_WEBHOOK_SECRET are not set; a submission was refused.");
      return Response.json({ error: "Enquiries are not set up on this server" }, { status: 503, headers: NO_STORE });
    }
    // Local development without the script: accept, and say so in the terminal (no personal details).
    console.info(`[enquiry] not delivered (development, no ENQUIRY_WEBHOOK_URL): ${checked.record.kind}${checked.record.subject ? ` re "${checked.record.subject}"` : ""}`);
    return Response.json({ ok: true, delivered: false }, { headers: NO_STORE });
  }

  try {
    await deliver(checked.record);
  } catch (error) {
    // The reason only, never the visitor's details.
    console.error(`[enquiry] delivery failed: ${error instanceof Error ? error.message : String(error)}`);
    return Response.json({ error: "Could not send" }, { status: 502, headers: NO_STORE });
  }
  return Response.json({ ok: true }, { headers: NO_STORE });
}
