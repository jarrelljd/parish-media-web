/*
  Results reviews, served at /reviews/<slug>. Unlisted and noindexed, like
  /proposals: never link these from Nav, the footer, or any other page.
  Built for a renewal meeting: Joe shares his screen and walks the pastor through it.

  Every number comes from Meta Ads Manager or Facebook / Instagram Insights
  screenshots Joe supplied. Keep each one something Joe can back up if asked.
*/

export type Review = {
  slug: string;
  parish: string;
  preparedFor: string;
  season: string;
  /** e.g. "September 23 – December 16, 2026" */
  period: string;
  headline: string;
  intro: string;
  /** The three big numbers in the opening */
  highlights: { value: number; suffix?: string; prefix?: string; label: string }[];
  /** Same weeks, last year vs this year */
  yearOverYear: {
    title: string;
    lastLabel: string;
    thisLabel: string;
    rows: { label: string; last: number; this: number; thisApprox?: boolean }[];
  };
  /** Followers gained in different stretches */
  followers: {
    title: string;
    body: string;
    bars: { label: string; sub: string; value: number; approx?: boolean; highlight?: boolean }[];
    instagram: { before: number; after: number; note: string };
  };
  ads: {
    title: string;
    spend: number;
    funnel: { value: number; label: string }[];
    signups: { label: string; count: number; costEach: number }[];
  };
  learned: {
    title: string;
    body: string;
    compare?: { label: string; value: number; highlight?: boolean }[];
    compareUnit?: string;
  }[];
  next: { title: string; body: string }[];
  notes: string[];
};

export const reviews: Review[] = [
  {
    slug: "holy-name-of-jesus",
    parish: "Holy Name of Jesus",
    preparedFor: "Fr. Adam Marchese",
    season: "Fall 2026 review",
    period: "September 23 – December 16, 2026",
    headline: "This fall was Holy Name's strongest season online, by far.",
    intro:
      "More people saw the parish, followed it, and signed up for events than last fall or in the six months before. Here is how it went.",
    highlights: [
      { value: 19, suffix: "×", label: "more new Facebook followers than last fall" },
      { value: 9, suffix: "×", label: "more views of the parish's Facebook page than last fall" },
      { value: 53, label: "people signed up for events and the retreat through the ads" },
    ],
    yearOverYear: {
      title: "Last fall vs. this fall",
      lastLabel: "Fall 2025",
      thisLabel: "Fall 2026",
      rows: [
        { label: "New Facebook followers", last: 53, this: 1000, thisApprox: true },
        { label: "Views of the Facebook page", last: 44000, this: 415000 },
        { label: "Likes, comments and shares", last: 4000, this: 34000 },
      ],
    },
    followers: {
      title: "More new followers in 12 weeks than in the six months before",
      body: "Followers are people who chose to keep hearing from the parish. This fall, about 1,000 of them did.",
      bars: [
        { label: "Fall 2025", sub: "12 weeks", value: 53 },
        { label: "Spring and summer 2026", sub: "6 months, Mar 23 – Sep 22", value: 184 },
        { label: "Fall 2026", sub: "12 weeks, with us", value: 1000, approx: true, highlight: true },
      ],
      instagram: {
        before: 28,
        after: 628,
        note: "Instagram followers, last 90 days. Views rose from about 570 to 111,033.",
      },
    },
    ads: {
      title: "What $820 in ads did",
      spend: 820,
      funnel: [
        { value: 49738, label: "times the ads were seen" },
        { value: 1244, label: "clicks from people who wanted to know more" },
        { value: 53, label: "sign-ups and registrations" },
      ],
      signups: [
        { label: "Young Families Dinner & Adoration", count: 21, costEach: 6 },
        { label: "Open House", count: 14, costEach: 19 },
        { label: "Retreat", count: 13, costEach: 31 },
        { label: "Friday Dinner & Adoration", count: 5, costEach: 5 },
      ],
    },
    learned: [
      {
        title: "Young families respond the most",
        body: "The young families dinner and Adoration ads brought in 21 sign-ups at about $6 each, the best of any ad.",
      },
      {
        title: "Video works",
        body: "One short retreat video brought in more than half of the retreat registrations, at about a quarter of the cost of the photo ads.",
        compareUnit: "Cost per retreat registration",
        compare: [
          { label: "Photo ads", value: 51 },
          { label: "Video", value: 13, highlight: true },
        ],
      },
    ],
    next: [
      { title: "More for young families", body: "They are the parish's most responsive audience, at the lowest cost per sign-up." },
      { title: "More short videos", body: "Video brought in retreat registrations for a quarter of the cost." },
      { title: "Fresh ads each season", body: "New material keeps people noticing, so results stay strong." },
    ],
    notes: [
      "Fall = September 23 – December 16 (2025 and 2026). Instagram: September 17 – December 15, compared with the 90 days before.",
      "Facebook rounds this fall's new followers to “1K”. Page views can include people who saw the ads.",
      "Sources: Meta Ads Manager; Facebook and Instagram Insights.",
    ],
  },
];

export function getReview(slug: string) {
  return reviews.find((r) => r.slug === slug);
}
