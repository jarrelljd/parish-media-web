"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import CalendlyEmbed from "@/components/CalendlyEmbed";
import { BOOKING_PREFILL_KEY, WEBSITE_REVIEW_CALENDLY_URL, type BookingPrefill } from "@/data/booking";

// Where FreeWebsiteForm sends a pastor after he requests his site, with
// Calendly prefilled from what he typed in the form. Same look as the
// landing page (FreeWebsiteContent): dark ink hero, the calendar sitting on
// the seam into the vellum page the way the before/after slider does. Once
// he books, the card thanks him in place until Calendly redirects to
// /free-website/booked.
//
// Framed as step 2 of 2 on purpose: pastors were landing here and leaving
// because the call read as optional. Don't say the site depends on booking.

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

function parse(raw: string): BookingPrefill {
  try {
    return JSON.parse(raw) ?? {};
  } catch {
    return {};
  }
}

const HERO = "text-balance font-serif text-[2.2rem] font-medium leading-[1.08] text-vellum sm:text-6xl";
const SUB = "mx-auto mt-5 max-w-2xl text-balance text-lg text-vellum/80 sm:text-xl";

// Step 1 is always done by the time he gets here; step 2 fills in once he books.
function Steps({ booked }: { booked: boolean }) {
  const steps = [
    { label: "Step 1 of 2 complete", text: "Your site is being\u00a0built", done: true },
    { label: booked ? "Step 2 of 2 complete" : "Step 2 of 2", text: booked ? "Meeting booked" : "Book your meeting", done: booked },
  ];
  return (
    <ol className="mx-auto grid max-w-xl grid-cols-2 gap-3 text-left motion-safe:animate-fade-up sm:gap-4">
      {steps.map((s, i) => (
        <li key={i} aria-current={!s.done ? "step" : undefined}>
          <span className={`block h-1.5 rounded-full ${s.done ? "bg-gilt-light" : "bg-vellum/20"}`} aria-hidden="true" />
          <span className="mt-3 flex items-start gap-2.5">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                s.done ? "bg-gilt-light text-ink" : "text-gilt-light ring-2 ring-inset ring-gilt-light"
              }`}
              aria-hidden="true"
            >
              {s.done ? <Check className="h-3.5 w-3.5" strokeWidth={3.5} /> : i + 1}
            </span>
            <span>
              <span className="block text-sm font-semibold leading-6 text-gilt-light">{s.label}</span>
              <span className="block text-base leading-snug text-vellum sm:text-lg">{s.text}</span>
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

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
    // a1 and a2 are the event's questions by position in Calendly: role, then
    // parish name and city/state. Reordering them there means updating this.
    if (prefill.role) url += `&a1=${encodeURIComponent(prefill.role)}`;
    const parish = [prefill.parish, prefill.cityState].filter(Boolean).join(", ");
    if (parish) url += `&a2=${encodeURIComponent(parish)}`;
  }

  return (
    <section className="pb-16 sm:pb-20">
      <div className="bg-ink px-6 pt-14 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <Steps booked={booked} />
          <h1 className={`mt-10 sm:mt-12 ${HERO} motion-safe:animate-fade-up`} style={{ animationDelay: "120ms" }}>
            {booked ? <>You&rsquo;re all set,&nbsp;Father</> : <>Book your review&nbsp;meeting</>}
          </h1>
          <p className={`${SUB} motion-safe:animate-fade-up`} style={{ animationDelay: "240ms" }}>
            {booked ? (
              <>We look forward to reviewing your site with&nbsp;you.</>
            ) : (
              <>So we can go over your new site&nbsp;together.</>
            )}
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
