// Parish Invitation Scorecard (/scorecard): questions, points, score bands,
// and report copy. Scoring logic lives in src/lib/scorecard.ts.
//
// Reframed 2026-12-21 (Joe): the scorecard measures how well the parish gets
// people to say yes (to ministries, volunteering, events, and giving), in the
// five pieces Parish Media Company actually builds. It no longer asks about
// newcomers, Plan Your Visit forms, or follow-up speed (Joe doesn't run Plan
// Your Visit campaigns). Old report links carry the old answers; parseAnswers
// in src/lib/scorecard.ts maps them.
//
// Aligned 2026-12-23 (Joe) with the five pieces on /parish, same names,
// same order: valuable content posted consistently, ads, flyers, giving, and
// the website. The old "steady posting" and "give before you ask" pieces are
// now one piece; their questions stay and count half.
//
// Points add up to 100, 20 per piece:
//   Post valuable content consistently = (frequency 10 + followers per
//       attendee 5 + growth 5 + homily clips 8 + main content 4 +
//       engagement 8) / 2
//   Ask with ads         = ads 20
//   Flyers people answer = how flyers are made 8 + how people sign up 6 + who answers 6,
//       capped at WEAK_FLYERS_MAX (a D) when flyers are AI-made or Word/bulletin scans
//   Make giving easy     = share of monthly expenses online recurring giving covers 20
//   A website that gets people to say yes = our own check of their homepage,
//       never a question (src/lib/websiteCheck.ts): works on a phone 5,
//       Give button 5, sign-up link 5, up to date 5. When we couldn't find
//       or open the site: WEBSITE_UNKNOWN_POINTS, and the letter says nothing.
//
// Copy rule: the report only quotes the parish's own numbers back to them,
// plus the client results in `proof` below (all published on /results).
// No invented benchmarks ("the average parish scores…") until there's real
// scorecard data to back them up.
//
// The written report (diagnosis + major problems) is built in
// src/lib/scorecardReport.ts.

// Client results the report may quote. Joe approved these for the report.
export const proof = {
  // Joe (2026-12-21): $2–3 is per sign-up on a form, not per person who shows up.
  adsCost:
    "For parishes we work with, each sign-up from an ad usually costs $2–3.",
  stPatrick:
    "At St. Patrick’s in South Hadley, MA, targeted ads plus steady posting brought in 65 young adult inquiries in 60 days and helped the parish build a young adult ministry from nothing.",
  stJoseph:
    "St. Joseph Parish in Los Banos, CA grew from 0 to 941 Instagram followers between February and June 2026, largely through consistent homily clips.",
  // Joe (2026-12-21): giving page, video (VSL), thank-you page, embedded widget.
  stJosephGiving:
    "St. Joseph Parish in Los Banos, CA doubled its monthly recurring giving in a week once we set up a proper giving page, a short video, a thank-you page, and a giving form right on the page.",
  quote: {
    text: "Joe’s work has been great. Easter Mass was the most packed it’s ever been.",
    name: "Fr. Jared DeLeo",
    role: "Pastor, St. Monica Catholic Parish, Palatka, FL",
  },
};

export type CategoryId = "content" | "ads" | "flyers" | "giving" | "website";

export type Choice = { value: string; label: string; points: number };

export type ChoiceQuestion = {
  kind: "choice";
  id: string;
  category: CategoryId;
  question: string;
  hint?: string;
  choices: Choice[];
};

// Follower counts: typed number, or one of the listed fallback choices.
export type CountQuestion = {
  kind: "count";
  id: "fbFollowers" | "igFollowers";
  question: string;
  hint?: string;
  fallbacks: { value: "unsure" | "none"; label: string }[];
};

export type Question =
  | { kind: "location"; id: "location"; question: string; hint?: string }
  | { kind: "attendance"; id: "attendance"; question: string; hint?: string }
  | CountQuestion
  | ChoiceQuestion;

// The four kinds of organic posts (know, like, trust, ask). Values match the
// mainContent choices below.
export const postTypes = [
  {
    value: "value",
    label: "Value posts",
    purpose: "make people like the parish",
    examples: "homily clips, short teachings",
  },
  {
    value: "connection",
    label: "Story posts",
    purpose: "help people know the parish",
    examples: "the pastor’s vocation story, his vision for the parish, staff introductions",
  },
  {
    value: "activity",
    label: "Activity posts",
    purpose: "help people trust the parish",
    examples: "event group photos, sacraments, milestones",
  },
  {
    value: "flyers",
    label: "Flyers",
    purpose: "are the asks",
    examples: "Mass times, events, volunteering. They work best when the other three are already in place",
  },
] as const;

// Order matters: the questions about asking come first (sign-ups, flyers,
// ads, giving), so the scorecard opens on what the parish asks people to do.
// The questions at the end (followers, engagement, frequency, main content)
// can be answered by the parish lookup that starts after the first question
// (src/lib/parishProfile.ts), so they come last and are skipped when the
// lookup has the answer. See PAGE_QUESTION_IDS.
export const questions: Question[] = [
  {
    kind: "location",
    id: "location",
    question: "What’s your parish, and where is it?",
    hint: "We use this to see how many people live around you and to look at your parish online.",
  },
  {
    kind: "attendance",
    id: "attendance",
    question:
      "About how many people attend Mass across all your weekend Masses combined?",
    hint: "Include the Saturday vigil. Your most recent October count works.",
  },
  {
    kind: "choice",
    id: "signups",
    category: "flyers",
    question: "When the parish asks for volunteers or sign-ups, who usually answers?",
    choices: [
      { value: "sameFew", label: "Mostly the same few people", points: 0 },
      { value: "someNew", label: "Some new faces", points: 3 },
      { value: "lotsNew", label: "Lots of new faces", points: 6 },
      { value: "unsure", label: "I'm not sure", points: 1 },
    ],
  },
  {
    kind: "choice",
    id: "signupHow",
    category: "flyers",
    question: "How do people usually sign up for a ministry, event, or volunteer role?",
    choices: [
      { value: "office", label: "They call or email the parish office", points: 0 },
      { value: "paper", label: "A paper or bulletin sign-up", points: 1 },
      { value: "webForm", label: "An online form on our website", points: 4 },
      { value: "metaForm", label: "A form right inside Facebook or Instagram", points: 6 },
    ],
  },
  {
    kind: "choice",
    id: "flyerMaker",
    category: "flyers",
    question: "How are most of your flyers made?",
    // Joe (2026-12-21): AI-made flyers tank response. The report says so
    // kindly ("they tend to look like ads"), never "slop".
    choices: [
      { value: "designer", label: "A designer, or a volunteer with design skills", points: 8 },
      { value: "templates", label: "Staff, using templates like Canva", points: 6 },
      { value: "ai", label: "AI tools like ChatGPT", points: 1 },
      { value: "word", label: "Word documents or bulletin scans", points: 0 },
      { value: "unsure", label: "I'm not sure", points: 2 },
    ],
  },
  {
    kind: "choice",
    id: "ads",
    category: "ads",
    question:
      "In the last 6 months, has your parish run paid Facebook or Instagram ads for events, ministries, or volunteer roles?",
    choices: [
      { value: "none", label: "No", points: 0 },
      // Joe (2026-12-23): boosting is a real start, so a D, not an F.
      { value: "boosted", label: "We boosted a post or two", points: 6 },
      { value: "under250", label: "Yes, ongoing, under $250/month", points: 12 },
      { value: "250-1000", label: "Yes, $250–$1,000/month", points: 18 },
      { value: "1000+", label: "Yes, more than $1,000/month", points: 20 },
    ],
  },
  {
    kind: "choice",
    id: "onlineGiving",
    category: "giving",
    question:
      "About how much of the parish’s monthly expenses does online recurring giving cover?",
    hint: "Monthly gifts people set up online, not the Sunday offertory. We recommend it covers all of them.",
    choices: [
      { value: "none", label: "Almost none", points: 0 },
      { value: "under25", label: "Less than a quarter", points: 4 },
      { value: "half", label: "About half", points: 10 },
      { value: "most", label: "Most of them", points: 15 },
      { value: "all", label: "All of them", points: 20 },
      { value: "unsure", label: "I'm not sure", points: 0 },
    ],
  },
  {
    kind: "choice",
    id: "growth",
    category: "content",
    question: "Compared to a year ago, your follower count is…",
    choices: [
      { value: "shrinking", label: "Shrinking", points: 0 },
      { value: "flat", label: "About the same", points: 1 },
      { value: "little", label: "Growing a little", points: 3 },
      { value: "fast", label: "Growing fast", points: 5 },
      { value: "unsure", label: "I'm not sure", points: 1 },
    ],
  },
  {
    kind: "choice",
    id: "homilyClips",
    category: "content",
    question: "Do you post short clips of your pastor’s homilies?",
    choices: [
      { value: "no", label: "No", points: 0 },
      { value: "occasionally", label: "Occasionally", points: 3 },
      { value: "regularly", label: "Yes, every week", points: 8 },
    ],
  },
  {
    kind: "count",
    id: "fbFollowers",
    question: "How many followers does your parish Facebook page have?",
    hint: "A rough number is fine.",
    fallbacks: [
      { value: "unsure", label: "I'm not sure" },
      { value: "none", label: "We don't have a Facebook page" },
    ],
  },
  {
    kind: "count",
    id: "igFollowers",
    question: "How many followers does your parish Instagram have?",
    hint: "A rough number is fine.",
    fallbacks: [
      { value: "unsure", label: "I'm not sure" },
      { value: "none", label: "We don't have Instagram" },
    ],
  },
  {
    kind: "choice",
    id: "engagement",
    category: "content",
    question:
      "On a typical post, about how many likes and comments do you get combined?",
    hint: "Think of an ordinary week, not your best post ever.",
    // Points here are placeholders. Engagement is scored as a % of followers
    // in src/lib/scorecard.ts, using the middle of each range.
    choices: [
      { value: "0-5", label: "0–5", points: 0 },
      { value: "6-20", label: "6–20", points: 0 },
      { value: "21-50", label: "21–50", points: 0 },
      { value: "51-100", label: "51–100", points: 0 },
      { value: "100+", label: "More than 100", points: 0 },
      { value: "unsure", label: "I'm not sure", points: 0 },
    ],
  },
  {
    kind: "choice",
    id: "frequency",
    category: "content",
    question: "How often does your parish post?",
    choices: [
      { value: "rarely", label: "A few times a month or less", points: 0 },
      { value: "weekly", label: "About once a week", points: 3 },
      { value: "few", label: "2–3 times a week", points: 7 },
      { value: "daily", label: "Daily or almost daily", points: 10 },
    ],
  },
  {
    kind: "choice",
    id: "mainContent",
    category: "content",
    question: "What do you mostly post?",
    hint: "Pick the one that makes up most of your feed.",
    // Values match postTypes above. Labels stay neutral on purpose so people
    // answer honestly; the flyers answer is the one the report calls out.
    choices: [
      { value: "value", label: "Helpful videos, like homily clips or advice from the pastor", points: 4 },
      { value: "connection", label: "Posts about the pastor, staff, or the parish’s story", points: 3 },
      { value: "activity", label: "Photos from parish life (events, sacraments, groups)", points: 3 },
      { value: "flyers", label: "Graphics announcing events, Mass times, and parish updates", points: 0 },
    ],
  },
];

// Followers (FB + IG combined) per weekend Mass attendee → points (max 5).
// Joe (2026-12-21): follower count matters less than people think.
export const followerRatioTiers = [
  { min: 4, points: 5 },
  { min: 2, points: 4 },
  { min: 1, points: 3 },
  { min: 0.5, points: 2 },
  { min: 0, points: 0 },
];
export const FOLLOWER_RATIO_UNSURE_POINTS = 1;

// Typical likes + comments as a share of followers → points (max 8).
// Joe (2026-12-21): 2 to 3 per 100 followers is healthy.
export const engagementRateTiers = [
  { min: 0.03, points: 8 },
  { min: 0.02, points: 7 },
  { min: 0.01, points: 4 },
  { min: 0.005, points: 2 },
  { min: 0, points: 0 },
];
export const ENGAGEMENT_UNSURE_POINTS = 2;
// Middle of each likes/comments range, used to estimate the rate.
export const engagementMidpoints: Record<string, number> = {
  "0-5": 2.5,
  "6-20": 13,
  "21-50": 35,
  "51-100": 75,
  "100+": 150,
};

// Questions the parish lookup can answer from their pages.
export const PAGE_QUESTION_IDS = ["fbFollowers", "igFollowers", "engagement", "frequency", "mainContent"] as const;

// The five pieces, named and ordered as on /parish (Joe, 2026-12-23).
export const categories: Record<
  CategoryId,
  { label: string; max: number; blurb: string }
> = {
  content: {
    label: "Post Valuable Content Consistently",
    max: 20,
    blurb: "3 to 5 posts a week, led by homily clips, so people know and trust the parish before it asks.",
  },
  ads: {
    label: "Ask With Ads",
    max: 20,
    blurb: "Ads for key ministries, events, and volunteer roles, so the ask reaches more people.",
  },
  flyers: {
    label: "Flyers People Answer",
    max: 20,
    blurb: "Good-looking flyers with one easy way to sign up.",
  },
  giving: {
    label: "Make Giving Easy",
    max: 20,
    blurb: "Monthly online giving that covers the parish’s monthly expenses.",
  },
  website: {
    label: "A Website That Gets People to Say Yes",
    max: 20,
    blurb: "Works on a phone, with a Give button and an easy way to sign up.",
  },
};

export const categoryOrder: CategoryId[] = ["content", "ads", "flyers", "giving", "website"];

// Flyers made with AI tools (everyone can tell), or Word documents and
// bulletin scans (hard to read on a phone), top out at a D (Joe, 2026-12-23),
// however easy signing up is.
export const WEAK_FLYERS_MAX = 9;

// Report-card grades (Joe, 2026-12-23), by share of the piece's points (or of
// 100 for the total): A 17-20, B 14-16, C 10-13, D 6-9, F 0-5. Curved on
// purpose: F means "not in place yet", not "below 60%". The cutoffs match
// the score bands below (85, 70, 50, 30).
export type Grade = "A" | "B" | "C" | "D" | "F";
export const gradeScale: { min: number; grade: Grade }[] = [
  { min: 0.85, grade: "A" },
  { min: 0.7, grade: "B" },
  { min: 0.5, grade: "C" },
  { min: 0.3, grade: "D" },
  { min: 0, grade: "F" },
];

// The website piece: 5 points per check we can see on their homepage.
export const SITE_CHECK_POINTS = 5;
// When we couldn't find or open their site: half credit, so a parish isn't
// marked down for our miss.
export const WEBSITE_UNKNOWN_POINTS = 10;

// Score caps (Joe, 2026-12-21): a parish can't score as "doing fine" while
// a core piece is missing.
// - No ongoing ads (none, or a boosted post or two): total capped at NO_ADS_CAP.
// - Online recurring giving covers almost none, or less than a quarter, of
//   the monthly expenses: capped at NO_GIVING_CAP.
// - A feed that's mostly flyers can't be "Thriving": capped at FLYERS_CAP.
export const NO_ADS_CAP = 59;
export const NO_GIVING_CAP = 69;
export const FLYERS_CAP = 84;
export const ONGOING_AD_VALUES = ["under250", "250-1000", "1000+"];
export const LOW_GIVING_VALUES = ["none", "under25"];

// Overall score bands (score is 0–100). `tone` drives the band's color in
// the PDF and on the results pages (red for critical through green).
export type BandTone = "critical" | "atRisk" | "stalled" | "gaps" | "thriving";

export const bands: { min: number; label: string; tone: BandTone; summary: string }[] = [
  {
    min: 85,
    label: "Thriving",
    tone: "thriving",
    summary:
      "When the parish asks, people say yes: to ministries, events, volunteering, and giving. The work now is protecting what’s working and building on it.",
  },
  {
    min: 70,
    label: "Strong, With Gaps",
    tone: "gaps",
    summary:
      "Most of the pieces are working, but a few gaps mean some asks still go unanswered. Closing them is where the next growth comes from.",
  },
  // Below 70 the labels name how much of the five pieces is in place, so a
  // low score reads as missing pieces, not poor work.
  {
    min: 50,
    label: "Mostly in Place",
    tone: "stalled",
    summary:
      "The main pieces are there. A few gaps keep more people from saying yes when the parish asks.",
  },
  {
    min: 30,
    label: "Partly in Place",
    tone: "atRisk",
    summary:
      "Some of the pieces are there, but not all five yet, so most asks reach the same few people.",
  },
  {
    min: 0,
    label: "Just Getting Started",
    tone: "critical",
    summary:
      "Most of the five pieces aren’t in place yet, so the parish’s asks reach few people. Each piece you add will make a real difference.",
  },
];

// Per-category report copy. Status is picked by % of the category's points:
// low < 40%, mid < 75%, high ≥ 75%.
export type Tier = "low" | "mid" | "high";

export const categoryCopy: Record<
  CategoryId,
  { status: Record<Tier, string>; fix: string }
> = {
  content: {
    status: {
      low: "The parish posts too rarely, and mostly asks, so few people respond when it does ask.",
      mid: "The parish posts, but not quite often enough, or with too few posts that give before they ask.",
      high: "The parish posts steadily, and its posts give before they ask.",
    },
    fix: "Post 3 to 5 times a week: a homily clip every week, plus a story and a photo from parish life, so the flyer isn’t the only thing people see.",
  },
  ads: {
    status: {
      low: "The parish’s asks only reach the few people who see its regular posts.",
      mid: "Some ads are running, but not enough to reach most of the people who’d say yes.",
      high: "Ads put the parish’s asks in front of the right people.",
    },
    fix: "Run ads for one key ministry, event, or volunteer role at a time, with a sign-up form right inside Facebook or Instagram.",
  },
  flyers: {
    status: {
      low: "The flyers and sign-ups make saying yes harder than it needs to be.",
      mid: "The flyers work, but saying yes could be easier.",
      high: "Flyers look good and saying yes is easy.",
    },
    fix: "Make flyers that look like the parish, are easy to read on a phone, and have one simple next step, like a short form.",
  },
  giving: {
    status: {
      low: "Online recurring giving covers little of the parish’s monthly expenses.",
      mid: "Online recurring giving covers part of the monthly expenses, but not all of them yet.",
      high: "Online recurring giving covers the parish’s monthly expenses.",
    },
    fix: "Set up a proper giving page with a short video, and invite parishioners to give monthly online. We recommend it cover all of the monthly expenses.",
  },
  website: {
    status: {
      low: "The website makes giving and signing up harder than it needs to be.",
      mid: "The website works, but giving or signing up could be easier.",
      high: "The website works on a phone and makes giving and signing up easy.",
    },
    fix: "Make the homepage work on a phone, with a Give button at the top and one easy way to sign up for what’s coming up.",
  },
};

export const US_STATES: [string, string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"],
  ["DE", "Delaware"], ["DC", "District of Columbia"], ["FL", "Florida"],
  ["GA", "Georgia"], ["HI", "Hawaii"], ["ID", "Idaho"], ["IL", "Illinois"],
  ["IN", "Indiana"], ["IA", "Iowa"], ["KS", "Kansas"], ["KY", "Kentucky"],
  ["LA", "Louisiana"], ["ME", "Maine"], ["MD", "Maryland"],
  ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"],
  ["NE", "Nebraska"], ["NV", "Nevada"], ["NH", "New Hampshire"],
  ["NJ", "New Jersey"], ["NM", "New Mexico"], ["NY", "New York"],
  ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"],
  ["RI", "Rhode Island"], ["SC", "South Carolina"], ["SD", "South Dakota"],
  ["TN", "Tennessee"], ["TX", "Texas"], ["UT", "Utah"], ["VT", "Vermont"],
  ["VA", "Virginia"], ["WA", "Washington"], ["WV", "West Virginia"],
  ["WI", "Wisconsin"], ["WY", "Wyoming"],
];
