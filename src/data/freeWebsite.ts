// Content for the free website redesign lead magnet (/free-website). One
// source so the landing page, its form, and the server action agree on styles, roles, and the delivery promise.

// Sites shown on the landing page. Screenshots live in
// public/images/free-website/ and were captured at 1440x900 from the old live
// site and our new build. St. Rocco's "after" is the new WordPress site. The
// Capuchins' "before" is what visitors see today: its background video is gone
// from Vimeo. St. Rose was dropped 2026-12-31 (too close to the Capuchins').
// St. Patrick's is the hero; the rest fill the "See the difference" grid.
export type Redesign = {
  key: string;
  parish: string;
  place: string;
  before: string;
  after: string;
  // Built, but not yet on the parish's own domain.
  notLive?: boolean;
  // Optional looping clip of the new homepage (its drone hero playing), built
  // by laying the page's text over the site's own hero video. `poster` is its
  // first frame, shown while it loads and to visitors who turn off motion.
  afterVideo?: { src: string; poster: string };
};

export const REDESIGNS: Redesign[] = [
  {
    key: "st-patrick",
    parish: "St. Patrick’s",
    place: "South Hadley, MA",
    before: "/images/free-website/st-patrick-before.jpg",
    after: "/images/free-website/st-patrick-after.jpg",
    afterVideo: {
      src: "/videos/free-website-st-patrick-after.mp4",
      poster: "/images/free-website/st-patrick-after-poster.jpg",
    },
  },
  {
    key: "st-monica",
    parish: "St. Monica",
    place: "Palatka, FL",
    before: "/images/free-website/st-monica-before.jpg",
    after: "/images/free-website/st-monica-after-poster.jpg",
    afterVideo: {
      src: "/videos/free-website-st-monica-after.mp4",
      poster: "/images/free-website/st-monica-after-poster.jpg",
    },
    notLive: true,
  },
  {
    key: "st-rocco",
    parish: "St. Rocco",
    place: "Cleveland, OH",
    before: "/images/free-website/st-rocco-before.jpg",
    after: "/images/free-website/st-rocco-wordpress-after.jpg",
    notLive: true,
  },
  {
    key: "capuchins",
    parish: "Midwest Capuchin Franciscans",
    place: "Province of St. Joseph",
    before: "/images/free-website/capuchins-before.jpg",
    after: "/images/free-website/capuchins-after-poster.jpg",
    // Their "Who We Are" film (0:15 to 0:30) playing in the homepage hero.
    afterVideo: {
      src: "/videos/free-website-capuchins-after.mp4",
      poster: "/images/free-website/capuchins-after-poster.jpg",
    },
    notLive: true,
  },
];

// The two homepage styles a parish can pick, each a real build from the
// Parish Website Template. (A third, "Family" / hero.mosaic, was dropped
// 2026-11-25 because it looked too close to Classic.)
export type SiteStyle = {
  id: "classic" | "cathedral";
  name: string;
  tagline: string;
  bestFor: string;
  example: { image: string; parish: string };
};

export const SITE_STYLES: SiteStyle[] = [
  {
    id: "classic",
    name: "Classic",
    tagline: "Warm welcome on the left, your church on the right, Mass times right below.",
    bestFor: "Most parishes",
    example: { image: "/images/free-website/st-monica-after.jpg", parish: "St. Monica, Palatka, FL" },
  },
  {
    id: "cathedral",
    name: "Cathedral",
    tagline: "Your church fills the whole screen, in a photo or drone video.",
    bestFor: "Beautiful or historic churches",
    example: { image: "/images/free-website/st-patrick-after.jpg", parish: "St. Patrick’s, South Hadley, MA" },
  },
];

// The form's last choice, for parishes who'd rather we decide. Matches the
// "Our pick" option in the Notion tracker's Style column.
export const STYLE_OUR_PICK = "Let us choose";
export const STYLE_VALUES = [...SITE_STYLES.map((s) => s.name), STYLE_OUR_PICK];

// The promise is "72 hours": a request on any day is due 3 calendar days
// later (Tue → Fri; Fri → Mon; weekends count). Worked out on Central time
// (where we're based) and returned as a plain calendar date, noon UTC, so it
// shows the same day in every US time zone. Counting hours in UTC used to
// push evening requests a day late. Holidays are not skipped.
const BUSINESS_TZ = "America/Chicago";

export function deliveryDate(from: Date = new Date()): Date {
  const [y, m, d] = from
    .toLocaleDateString("en-CA", { timeZone: BUSINESS_TZ }) // YYYY-MM-DD
    .split("-")
    .map(Number);
  return new Date(Date.UTC(y, m - 1, d + 3, 12));
}

export function formatDeliveryDate(d: Date): string {
  return d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}

// YYYY-MM-DD, for date-only fields (the Notion tracker's "Promised by").
export function isoDay(d: Date): string {
  return d.toISOString().slice(0, 10);
}

// Parish leaders' titles read better in the confirmation than a first name
// alone ("Thank you, Fr. John").
export function greetingName(full: string): string {
  const parts = full.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "";
  const title = /^(fr|father|dcn|deacon|msgr|rev|sr|br)\.?$/i.test(parts[0]);
  return title && parts[1] ? `${parts[0]} ${parts[1]}` : parts[0];
}
