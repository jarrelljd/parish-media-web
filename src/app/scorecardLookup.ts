"use server";

// Server actions for the scorecard's parish lookup: the quiz starts one as
// soon as it knows the parish name and city, then checks on it before the
// questions the lookup can answer.

import { after } from "next/server";
import { headers } from "next/headers";
import { US_STATES } from "@/data/scorecard";
import { parishEmailDomain } from "@/lib/parishFinder";
import { buildParishProfile, deriveAnswers, type DerivedAnswers, type ParishProfile } from "@/lib/parishProfile";
import { finishLookup, getLookup, parishKey, reserveLookup, reserveRetry } from "@/lib/parishLookupStore";

// One log line per lookup, so the hit rate shows up in Railway's logs.
function logLookup(label: string, profile: ParishProfile) {
  const found = [profile.pages.website && "website", profile.facebook && "Facebook", profile.instagram && "Instagram"].filter(Boolean);
  const where = `${profile.input.name}, ${profile.input.city} ${profile.input.state}`;
  if (profile.facebook || profile.instagram) {
    console.log(`Parish lookup (${label}) found ${found.join(", ")}: ${where}`);
  } else {
    console.warn(`Parish lookup (${label}) found no Facebook or Instagram: ${where}. ${profile.pages.notes.join(" ")}`.trim());
  }
}

export async function startParishLookup(name: string, city: string, state: string): Promise<{ id: string | null }> {
  const apifyKey = process.env.APIFY_TOKEN;
  const openaiKey = process.env.OPENAI_API_KEY;
  const n = String(name ?? "").trim().slice(0, 120);
  const c = String(city ?? "").trim().slice(0, 100);
  const s = String(state ?? "").trim().toUpperCase();
  if (!apifyKey || !openaiKey || n.length < 3 || !c || !US_STATES.some(([abbr]) => abbr === s)) return { id: null };

  const h = await headers();
  const visitor = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const slot = reserveLookup(parishKey(n, c, s), visitor);
  if (!slot) return { id: null };

  if (slot.isNew) {
    after(async () => {
      try {
        const profile = await buildParishProfile({ name: n, city: c, state: s }, { apify: apifyKey, openai: openaiKey });
        logLookup("quiz", profile);
        finishLookup(slot.id, profile);
      } catch (err) {
        console.error("Parish lookup failed:", err);
        finishLookup(slot.id, null);
      }
    });
  }
  return { id: slot.id };
}

// Called from the opt-in form once a valid address is typed. When the quiz's
// lookup found no Facebook or Instagram and the address is on a parish domain
// (not a free provider, not a diocese), the lookup runs again starting from
// that domain, the surest sign of the parish's own site. The opt-in waits
// for it.
export async function retryLookupWithEmail(
  id: string,
  address: string,
  name: string,
  city: string,
  state: string,
): Promise<void> {
  const apifyKey = process.env.APIFY_TOKEN;
  const openaiKey = process.env.OPENAI_API_KEY;
  const a = String(address ?? "").trim().slice(0, 200);
  if (!apifyKey || !openaiKey || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(a) || !parishEmailDomain(a)) return;
  const n = String(name ?? "").trim().slice(0, 120);
  const c = String(city ?? "").trim().slice(0, 100);
  const s = String(state ?? "").trim().toUpperCase();
  if (n.length < 3 || !c || !US_STATES.some(([abbr]) => abbr === s)) return;
  const lookupId = String(id ?? "");
  if (!reserveRetry(lookupId)) return;
  after(async () => {
    try {
      const profile = await buildParishProfile({ name: n, city: c, state: s, email: a }, { apify: apifyKey, openai: openaiKey });
      logLookup("email retry", profile);
      finishLookup(lookupId, profile);
    } catch (err) {
      console.error("Parish lookup retry failed:", err);
      finishLookup(lookupId, null);
    }
  });
}

export type ParishLookupStatus =
  | { status: "pending" }
  | { status: "failed" }
  | {
      status: "done";
      derived: DerivedAnswers;
      found: { facebook: boolean; instagram: boolean; posts: number };
    };

export async function checkParishLookup(id: string): Promise<ParishLookupStatus> {
  const e = getLookup(String(id ?? ""));
  if (!e || e.status === "failed") return { status: "failed" };
  if (e.status === "pending") return { status: "pending" };
  return {
    status: "done",
    derived: deriveAnswers(e.profile),
    found: { facebook: !!e.profile.facebook, instagram: !!e.profile.instagram, posts: e.profile.posts.length },
  };
}
