/*
  Results reviews, served at /reviews/<slug>. Unlisted and noindexed, like
  /proposals: never link these from Nav, the footer, or any other page.

  A review shows what a pilot did. With `proposal` set, the same page becomes a
  renewal proposal written for the parish finance council: the pilot results,
  then the plan, the cost, the payback, and next steps.

  Every number comes from Meta Ads Manager, Facebook / Instagram Insights
  screenshots Joe supplied, or Joe's renewal call with the pastor. Keep each one
  something Joe can back up if asked. Don't put anything here that came up
  privately on a call unless Joe approves it.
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
  /** The three big numbers that open the results */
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
    bars: { label: string; sub: string; value: number; days: number; approx?: boolean; highlight?: boolean }[];
    instagram: { before: number; after: number; note: string };
  };
  ads: {
    title: string;
    spend: number;
    funnel: { value: number; label: string }[];
    signups: { label: string; count: number; costEach: number }[];
    /** One line under the sign-ups, e.g. the retreat's return */
    note?: string;
  };
  learned: {
    title: string;
    body: string;
    compare?: { label: string; value: number; highlight?: boolean }[];
    compareUnit?: string;
  }[];
  /** Shown only on a plain review (no proposal) */
  next: { title: string; body: string }[];
  notes: string[];
  proposal?: Proposal;
};

export type Proposal = {
  title: string;
  preparedFor: string;
  date: string;
  intro: string;
  /** One or two sentences that open the plan section */
  planIntro: string;
  glance: { label: string; value: string; detail: string }[];
  voices: { title: string; items: string[] };
  goals: { title: string; items: string[] };
  plan: { label: string; title: string; body: string }[];
  timeline: { when: string; title: string; body: string }[];
  parishProvides: string[];
  investment: {
    plan: string;
    total: string;
    billing: string;
    monthly: string;
    monthlyNote: string;
    pilot: string;
    bridge: string;
    terms: string[];
  };
  payback: {
    title: string;
    intro: string;
    examples: { value: string; label: string }[];
    note: string;
  };
  compare: {
    title: string;
    intro: string;
    us: string;
    them: string;
    /** usOk / themOk show a check or a cross in the chart */
    rows: { label: string; us: string; them: string; usOk: boolean; themOk: boolean }[];
  };
  nextSteps: { when: string; title: string; body: string }[];
  continuity: string;
  contact: { name: string; phone: string };
  /** A saved PDF of the page, in public/downloads. Without one, the download button prints the page. */
  pdf?: string;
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
      "More people saw the parish, followed it, and signed up for events than last fall or in the six months before.",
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
        { label: "Fall 2025", sub: "12 weeks", value: 53, days: 85 },
        { label: "Spring–summer 2026", sub: "6 months", value: 184, days: 184 },
        { label: "Fall 2026", sub: "the pilot", value: 1000, days: 85, approx: true, highlight: true },
      ],
      instagram: {
        before: 28,
        after: 628,
        note: "In the last 90 days. Views rose from about 570 to 111,033.",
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
      note: "The retreat ads paid for themselves: $400 brought in $602 in registrations.",
    },
    learned: [
      {
        title: "Young families respond the most",
        body: "21 sign-ups at about $6 each, the best of any ad.",
      },
      {
        title: "Video works",
        body: "One short retreat video brought in over half the retreat registrations, at a quarter of the photo ads' cost.",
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
      "Pilot: Sept. 23 – Dec. 16, 2026; last fall = the same dates in 2025. Instagram: Sept. 17 – Dec. 15 vs. the 90 days before. Facebook rounds this fall's new followers to “1K”; page views can include ad views. Sources: Meta Ads Manager; Facebook and Instagram Insights.",
    ],

    // From Joe's renewal call with Fr. Adam, December 16, 2026.
    proposal: {
      title: "A plan for Holy Name of Jesus in 2027",
      preparedFor: "Fr. Adam Marchese and the Parish Finance Committee",
      date: "December 2026",
      intro:
        "The 90-day pilot was the parish's strongest season online by far. We propose a 12-month partnership to reach more young families, grow monthly giving, and support this fall's capital campaign.",
      planIntro:
        "Keep what works, add two growth campaigns, and get ready for the capital campaign.",
      glance: [
        {
          label: "The proposal",
          value: "12 months",
          detail: "Social media, ads, two new campaigns, capital campaign support",
        },
        { label: "The cost", value: "$30,000", detail: "paid in full, or $3,000 a month" },
        { label: "The pilot", value: "19×", detail: "new Facebook followers vs. last fall" },
        { label: "Paying for itself", value: "50 families", detail: "giving $50 a month covers the cost" },
      ],
      voices: {
        title: "What Fr. Adam has seen",
        items: [
          "A man emailed Fr. Adam: after seeing his posts on social media, he wants to come back to Mass.",
        ],
      },
      goals: {
        title: "What the parish wants in 2027",
        items: [
          "Reach more young families and help them take a first step into the parish.",
          "Grow monthly online giving for a steadier budget.",
          "Launch the capital campaign strong this fall: a new building on the old convent site (ministry space, a larger perpetual adoration chapel) and school and church renovations.",
        ],
      },
      plan: [
        {
          label: "New",
          title: "Plan Your Visit",
          body: "Ads that invite local families to Mass, with a staff member ready to welcome them.",
        },
        {
          label: "New",
          title: "Monthly giving",
          body: "A simple GiveCentral giving page, with ads that invite young families to give each month.",
        },
        {
          label: "This fall",
          title: "Capital campaign",
          body: "Filmed at the parish in March, with videos and ads ready for the launch.",
        },
        {
          label: "Ongoing",
          title: "Keep growing",
          body: "Posts, podcast clips, and ads that grow the accounts and bring in school leads.",
        },
      ],
      timeline: [
        { when: "Jan – Feb", title: "Keep the momentum", body: "Posts, clips, stories, and event ads continue." },
        { when: "March", title: "Filming", body: "Giving, Plan Your Visit, and campaign videos." },
        { when: "Spring", title: "Launch both campaigns", body: "Track new visitors and monthly givers." },
        { when: "Summer", title: "Double down", body: "More behind what works; drop the rest." },
        { when: "Sept – Oct", title: "Capital campaign", body: "Videos and ads from day one." },
      ],
      parishProvides: [
        "A staff member to follow up with new families",
        "podcast episodes",
        "event details and approved photos",
        "GiveCentral access",
        "the ad budget, paid directly to Meta",
      ],
      investment: {
        plan: "12-month partnership",
        total: "$30,000",
        billing: "for the year (saves $6,000)",
        monthly: "$3,000 a month",
        monthlyNote: "$36,000 a year",
        pilot:
          "Paid in full, that's $2,500 a month: less than the pilot ($10,000, about $3,333 a month), with filming and two new campaigns added.",
        bridge:
          "The parish can go month to month at $3,000 while the committee decides; those payments count toward the $30,000.",
        terms: [
          "Ad spend is separate, paid directly to Meta. The pilot used about $820.",
        ],
      },
      payback: {
        title: "How it pays for itself",
        intro: "",
        examples: [
          { value: "$2,500", label: "a month in new giving covers the year" },
          { value: "50 families", label: "giving $50 a month online" },
        ],
        note: "The giving campaign is built to cover the partnership. Examples, not guarantees; new school families and parishioners add to the return.",
      },
      compare: {
        title: "Partnering vs. hiring",
        intro: "",
        us: "This partnership",
        them: "A full-time hire",
        rows: [
          { label: "Likely results", us: "High: the pilot already worked here", them: "Unproven", usOk: true, themOk: false },
          { label: "Cost per year", us: "$30,000", them: "More, with salary and benefits", usOk: true, themOk: false },
          { label: "Start", us: "Already running", them: "After hiring and training", usOk: true, themOk: false },
          { label: "Experience", us: "20+ parishes, dioceses, and religious orders", them: "Depends on the person", usOk: true, themOk: false },
        ],
      },
      nextSteps: [
        { when: "January 6, 4 PM Eastern", title: "Follow-up call", body: "Joe and Fr. Adam go over questions." },
        { when: "January", title: "Business manager review", body: "Fr. Adam and the business manager review." },
        {
          when: "Early February",
          title: "Parish Finance Committee",
          body: "The committee decides; Joe can attend.",
        },
        { when: "March", title: "Filming, if approved", body: "" },
      ],
      continuity: "Posting and ads keep running while the committee decides.",
      contact: { name: "Joe Jarrell", phone: "(414) 539-7834" },
      pdf: "/downloads/holy-name-of-jesus-2027-proposal.pdf",
    },
  },
];

export function getReview(slug: string) {
  return reviews.find((r) => r.slug === slug);
}
