"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import CalendlyEmbed from "@/components/CalendlyEmbed";
import { BOOKING_PREFILL_KEY, WEBSITE_REVIEW_CALENDLY_URL } from "@/data/booking";

// Where FreeWebsiteForm sends a pastor after he requests his site, with
// Calendly prefilled from what he typed in the form. Same look as the
// landing page (FreeWebsiteContent): dark ink hero, the calendar sitting on
// the seam into the vellum page the way the before/after slider does. Once
// he books, the card thanks him in place until Calendly redirects to
// /free-website/booked.

type Prefill = { name?: string; email?: string };

// The prefill sits in sessionStorage, which only exists in the browser. Read
// as a string so useSyncExternalStore gets a stable snapshot; null on the server.
function readPrefill(): string {
  try {
    return sessionStorage.getItem(BOOKING_PREFILL_KEY) ?? "{}";
  } catch {
    return "{}";
  }
}
const noSubscribe = () => () => {};

function parse(raw: string): Prefill {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}

const HERO = "text-balance font-serif text-[2.2rem] font-medium leading-[1.08] text-vellum sm:text-6xl";
const SUB = "mx-auto mt-5 max-w-2xl text-balance text-lg text-vellum/80 sm:text-xl";
const EYEBROW = "text-sm font-semibold uppercase tracking-[0.2em] text-gilt-light";

export default function WebsiteReviewBooking() {
  const raw = useSyncExternalStore(noSubscribe, readPrefill, () => null);
  const [booked, setBooked] = useState(false);
  const onScheduled = useCallback(() => setBooked(true), []);

  const prefill = raw === null ? null : parse(raw);
  let url: string | null = null;
  if (prefill) {
    url = WEBSITE_REVIEW_CALENDLY_URL;
    if (prefill.name) url += `&name=${encodeURIComponent(prefill.name)}`;
    if (prefill.email) url += `&email=${encodeURIComponent(prefill.email)}`;
  }

  return (
    <section className="pb-16 sm:pb-20">
      <div className="bg-ink px-6 pt-14 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <p className={`${EYEBROW} motion-safe:animate-fade-up`}>Your request is in</p>
          <h1 className={`mt-4 ${HERO} motion-safe:animate-fade-up`} style={{ animationDelay: "120ms" }}>
            We&rsquo;re building your site,&nbsp;Father
          </h1>
          <p className={`${SUB} motion-safe:animate-fade-up`} style={{ animationDelay: "240ms" }}>
            Pick a time to review it together. It&rsquo;ll be in your inbox
            before we&nbsp;meet.
          </p>
        </div>
      </div>
      <div className="bg-linear-to-b from-ink from-[18rem] to-transparent to-[18rem] px-6 pt-12">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/30 ring-1 ring-ink/5">
          {booked ? (
            <div role="status" className="flex min-h-[28rem] flex-col items-center justify-center px-8 py-16 text-center sm:px-16">
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gilt-light text-ink shadow-lg shadow-gilt/30">
                <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
              </span>
              <p className="mt-6 text-balance font-serif text-4xl font-medium leading-tight text-ink sm:text-5xl">
                You&rsquo;re booked,&nbsp;Father
              </p>
              <p className="mx-auto mt-4 max-w-lg text-pretty text-lg leading-relaxed text-ink/70">
                The invitation is on its way. Your new website will
                arrive in your inbox before we&nbsp;meet.
              </p>
              <p className="mt-8 font-serif text-xl text-ink/60">God bless, and talk&nbsp;soon.</p>
            </div>
          ) : url ? (
            // Rendered in the browser only, so the prefill is in the URL Calendly loads.
            <CalendlyEmbed url={url} trackScheduleEvent onScheduled={onScheduled} />
          ) : (
            <div style={{ height: "700px" }} aria-hidden="true" />
          )}
        </div>
      </div>
    </section>
  );
}
