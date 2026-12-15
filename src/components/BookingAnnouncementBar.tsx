"use client";

import { useEffect, useState } from "react";
import BrandMark from "./BrandMark";
import ScrollToBookingButton from "./ScrollToBookingButton";

// Slim header for landing pages that leave out the main nav: the logo on the
// left (not a link, so visitors stay on the page) and a button on the right
// that scrolls down to the booking calendar. Dark to match the page's hero.
//
// revealAfter (optional): the id of the page's hero. On phones the bar then
// stays out of sight (and takes no space) while the hero is on screen, and
// slides down once the visitor scrolls past it, since the hero has its own
// big button. Larger screens always show it. Default: always shown.
export default function BookingAnnouncementBar({
  label = "Book a free Parish Growth Review",
  mobileLabel = "Book a call",
  buttonRadius = "rounded-full",
  tone = "ink",
  revealAfter,
}: {
  label?: string;
  mobileLabel?: string;
  buttonRadius?: string;
  // Match the page's hero band: ink (default) or deep lapis.
  tone?: "ink" | "lapis";
  revealAfter?: string;
}) {
  const [past, setPast] = useState(false);

  useEffect(() => {
    if (!revealAfter) return;
    const hero = document.getElementById(revealAfter);
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPast(!entry.isIntersecting && entry.boundingClientRect.top < 0);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [revealAfter]);

  const reveal = revealAfter
    ? `max-sm:fixed max-sm:inset-x-0 max-sm:transition-transform max-sm:duration-300 motion-reduce:transition-none ${
        past ? "" : "max-sm:-translate-y-full"
      }`
    : "";

  return (
    <header
      className={`sticky top-0 z-50 border-b border-vellum/10 ${tone === "lapis" ? "bg-lapis-deep/95" : "bg-ink/95"} backdrop-blur ${reveal}`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 sm:px-6">
        <span className="flex min-w-0 items-center gap-2.5 text-vellum">
          <BrandMark className="h-8 w-6 shrink-0 text-vellum" />
          <span className="truncate font-serif text-lg font-semibold leading-none sm:text-[1.35rem]">
            Parish Media Company
          </span>
        </span>
        <ScrollToBookingButton className={`group inline-flex shrink-0 items-center gap-2 ${buttonRadius} bg-vellum px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-white sm:px-5 sm:text-[15px]`}>
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">{mobileLabel}</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5 motion-reduce:transition-none"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m0 0-6-6m6 6 6-6" />
          </svg>
        </ScrollToBookingButton>
      </div>
    </header>
  );
}
