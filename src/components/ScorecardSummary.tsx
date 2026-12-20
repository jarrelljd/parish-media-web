"use client";

import { useCallback, useState, useSyncExternalStore } from "react";
import { Check } from "lucide-react";
import CalendlyEmbed from "@/components/CalendlyEmbed";
import { SCORECARD_RESULT_KEY, type StoredScorecardResult } from "@/components/ScorecardParts";
import { GROWTH_REVIEW_CALENDLY_URL } from "@/data/booking";

// Shown after the scorecard opt-in, and linked from the report PDF. Same
// structure as /free-website/book (WebsiteReviewBooking): step 1 of 2 is done
// (the scorecard is emailed by the Zap), step 2 is booking the Free Parish
// Growth Review, with the calendar right under the headline. Keep it to that.

// The opt-in stores the result in this tab. Visitors arriving from the
// report PDF (often another device) only bring ?name= in the link. Read as a
// string so useSyncExternalStore gets a stable snapshot; null on the server.
function readStoredResult(): string {
  try {
    const stored = sessionStorage.getItem(SCORECARD_RESULT_KEY);
    if (stored) return stored;
  } catch {}
  const name = new URLSearchParams(window.location.search).get("name")?.trim();
  return name ? JSON.stringify({ name }) : "{}";
}
const noSubscribe = () => () => {};

// Prefill Calendly with what they just typed, so booking is one less form.
function bookingUrl(raw: string): string {
  let data: Partial<StoredScorecardResult> = {};
  try {
    data = JSON.parse(raw) ?? {};
  } catch {}
  const name = String(data.name ?? "").trim().slice(0, 120);
  const email = String(data.email ?? "").trim().slice(0, 120);
  let url = `${GROWTH_REVIEW_CALENDLY_URL}&hide_event_type_details=1`;
  if (name) url += `&name=${encodeURIComponent(name)}`;
  if (email) url += `&email=${encodeURIComponent(email)}`;
  return url;
}

// Step 1 is always done by the time they get here; step 2 fills in once they book.
function Steps({ booked }: { booked: boolean }) {
  const steps = [
    { label: "Step 1 of 2 complete", text: "Your scorecard is\u00a0sent", done: true },
    { label: booked ? "Step 2 of 2 complete" : "Step 2 of 2", text: booked ? "Review booked" : "Book your free\u00a0review", done: booked },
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

export default function ScorecardSummary() {
  const raw = useSyncExternalStore(noSubscribe, readStoredResult, () => null);
  const [booked, setBooked] = useState(false);
  const onScheduled = useCallback(() => setBooked(true), []);

  return (
    // Report PDF links end in #book.
    <section id="book" className="pb-16 sm:pb-20">
      <div className="bg-ink px-6 pt-14 sm:pt-20">
        <div className="mx-auto max-w-3xl text-center">
          <Steps booked={booked} />
          <h1
            className="mt-10 text-balance font-serif text-[2.2rem] font-medium leading-[1.08] text-vellum motion-safe:animate-fade-up sm:mt-12 sm:text-6xl"
            style={{ animationDelay: "120ms" }}
          >
            {booked ? <>You&rsquo;re all&nbsp;set</> : <>Book your free Parish Growth&nbsp;Review</>}
          </h1>
          <p
            className="mx-auto mt-5 max-w-2xl text-balance text-lg text-vellum/80 motion-safe:animate-fade-up sm:text-xl"
            style={{ animationDelay: "240ms" }}
          >
            {booked ? (
              <>We look forward to going over your scorecard with&nbsp;you.</>
            ) : (
              <>
                We&rsquo;ll go over your scorecard and what to fix first.
                Please pick a time when the pastor can&nbsp;join.
              </>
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
                Your review is&nbsp;booked
              </p>
              <p className="mx-auto mt-4 max-w-lg text-pretty text-lg leading-relaxed text-ink/70">
                The invitation is on its way to your&nbsp;inbox.
              </p>
            </div>
          ) : raw !== null ? (
            // Rendered in the browser only, so the prefill is in the URL
            // Calendly loads. No trackScheduleEvent: Calendly redirects to
            // /call-confirmed after booking, which fires Schedule.
            <CalendlyEmbed url={bookingUrl(raw)} onScheduled={onScheduled} />
          ) : (
            <div style={{ height: "700px" }} aria-hidden="true" />
          )}
        </div>
        <p className="mx-auto mt-8 max-w-xl text-balance text-center text-base text-ink/70">
          Don&rsquo;t see your scorecard? Check your spam or
          promotions&nbsp;folder.
        </p>
      </div>
    </section>
  );
}
