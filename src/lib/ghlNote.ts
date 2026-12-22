import { after } from "next/server";

// Adds a note to a lead's GoHighLevel contact saying what they opted in for
// (scorecard, free website, free book), so the contact's profile shows each
// opt-in with its date and details.
//
// The Zaps stay in charge of creating the contact, the pipeline card, the
// tag and the Slack alert. This only adds the note: it waits for Zapier to
// create the contact (usually a few seconds), finds it by email, then
// writes the note. It runs after the visitor already has their success
// screen (Next's after()), and any failure is only logged, so it can never
// slow down or break an opt-in.

const API = "https://services.leadconnectorhq.com";
const VERSION = "2021-07-28";
// The Parish Media Company sub-account (not a secret).
const LOCATION_ID = process.env.GHL_LOCATION_ID || "xQBrSd1LDFmwGkrioiGI";
// Seconds to wait before each lookup. A repeat opt-in is found on the first
// try; a new lead appears once its Zap has run.
const LOOKUP_DELAYS = [5, 15, 30, 60, 120, 240];

function ghlHeaders(token: string) {
  return {
    Authorization: `Bearer ${token}`,
    Version: VERSION,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
}

async function findContactId(token: string, email: string): Promise<string | null> {
  const url = `${API}/contacts/search/duplicate?locationId=${encodeURIComponent(LOCATION_ID)}&email=${encodeURIComponent(email)}`;
  const res = await fetch(url, { headers: ghlHeaders(token) });
  if (!res.ok) throw new Error(`GHL contact lookup responded with ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as { contact?: { id?: string } | null };
  return data.contact?.id ?? null;
}

function stamp(d: Date): string {
  return d.toLocaleString("en-US", {
    timeZone: "America/Chicago",
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZoneName: "short",
  });
}

type NoteLine = string | false | null | undefined;

async function writeNote(email: string, title: string, lines: NoteLine[], at: Date): Promise<void> {
  const token = process.env.GHL_API_TOKEN;
  if (!token) {
    console.warn("GHL_API_TOKEN is not set; skipping opt-in note.");
    return;
  }

  let contactId: string | null = null;
  for (const delay of LOOKUP_DELAYS) {
    await new Promise((r) => setTimeout(r, delay * 1000));
    contactId = await findContactId(token, email);
    if (contactId) break;
  }
  if (!contactId) {
    console.error(`GHL opt-in note skipped: no contact for ${email} after ~8 minutes (${title}).`);
    return;
  }

  const body = [title, stamp(at), "", ...lines.filter((l): l is string => Boolean(l))].join("\n");
  const res = await fetch(`${API}/contacts/${contactId}/notes`, {
    method: "POST",
    headers: ghlHeaders(token),
    body: JSON.stringify({ body }),
  });
  if (!res.ok) throw new Error(`GHL create note responded with ${res.status}: ${await res.text()}`);
}

// Call from a server action once the opt-in has succeeded. `title` is the
// note's first line (e.g. "Opted in: Parish Invitation Scorecard"); `lines` are
// the details under it (empty or false entries are dropped).
export function addOptInNote(email: string, title: string, lines: NoteLine[]): void {
  const at = new Date();
  after(async () => {
    try {
      await writeNote(email.trim().toLowerCase(), title, lines, at);
    } catch (err) {
      console.error(`Failed to add GHL opt-in note (${title}):`, err);
    }
  });
}
