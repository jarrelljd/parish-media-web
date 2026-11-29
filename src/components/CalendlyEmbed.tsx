"use client";

import { useEffect } from "react";
import Script from "next/script";
import { markScheduleTracked, trackSchedule } from "@/lib/pixel";

export default function CalendlyEmbed({
  url,
  trackScheduleEvent = false,
  onScheduled,
}: {
  url: string;
  // Fires the Meta "Schedule" event the moment Calendly's own inline widget
  // reports a completed booking (via its postMessage API — no Calendly-side
  // webhook or redirect config needed). Opt-in per page.
  trackScheduleEvent?: boolean;
  // Called on the same message, e.g. to show a thank-you in place.
  onScheduled?: () => void;
}) {
  useEffect(() => {
    if (!trackScheduleEvent && !onScheduled) return;

    function handleMessage(event: MessageEvent) {
      if (event.origin !== "https://calendly.com") return;
      if (event.data?.event === "calendly.event_scheduled") {
        if (trackScheduleEvent) {
          trackSchedule();
          markScheduleTracked();
        }
        onScheduled?.();
      }
    }

    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [trackScheduleEvent, onScheduled]);

  return (
    <>
      <div
        className="calendly-inline-widget"
        data-url={url}
        style={{ minWidth: "320px", height: "700px" }}
      />
      <Script
        src="https://assets.calendly.com/assets/external/widget.js"
        strategy="afterInteractive"
      />
    </>
  );
}
