// The Free Parish Growth Review calendar (Calendly "consult" event), styled
// to the site's colors. One source for every page that embeds it.
export const GROWTH_REVIEW_CALENDLY_URL =
  "https://calendly.com/parishmedia/consult?hide_gdpr_banner=1&text_color=1d1a16&primary_color=1f3263";

// The new-website review meeting a pastor books right after requesting his
// free redesign (/free-website/book), styled to the landing page's colors.
// Its Calendly event redirects to /free-website/booked after a booking.
export const WEBSITE_REVIEW_CALENDLY_URL =
  "https://calendly.com/parishmedia/parish-growth-review-clone?hide_event_type_details=1&hide_gdpr_banner=1&text_color=1d1a16&primary_color=1f3263";

// What the free-website form leaves for the booking pages.
export type BookingPrefill = {
  name?: string;
  email?: string;
  role?: string;
  parish?: string;
  cityState?: string;
};

// sessionStorage key for the above (not in our URLs, so it stays out of
// analytics and logs). /free-website/book fills in Calendly from it.
export const BOOKING_PREFILL_KEY = "pmc-website-review-prefill";
