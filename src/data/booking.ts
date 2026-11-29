// The Free Parish Growth Review calendar (Calendly "consult" event), styled
// to the site's colors. One source for every page that embeds it.
export const GROWTH_REVIEW_CALENDLY_URL =
  "https://calendly.com/parishmedia/consult?hide_gdpr_banner=1&text_color=1d1a16&primary_color=1f3263";

// The new-website review meeting a pastor books right after requesting his
// free redesign (/free-website/book), styled to the landing page's colors.
// Its Calendly event should have no redirect: the page thanks him in place.
export const WEBSITE_REVIEW_CALENDLY_URL =
  "https://calendly.com/parishmedia/parish-growth-review-clone?hide_event_type_details=1&hide_gdpr_banner=1&text_color=1d1a16&primary_color=1f3263";

// sessionStorage key: the free-website form leaves the pastor's name and
// email here (not in the URL, so they stay out of analytics and logs) so the booking page's Calendly opens already filled in.
export const BOOKING_PREFILL_KEY = "pmc-website-review-prefill";
