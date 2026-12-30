// Scoring + report builder for the Parish Invitation Scorecard.
// Pure functions, shared by the browser (instant score) and the server
// (re-scores the submitted answers so the lead email can't be spoofed).
// All points, bands, and copy live in src/data/scorecard.ts.

import {
  ENGAGEMENT_UNSURE_POINTS,
  FLYERS_CAP,
  FOLLOWER_RATIO_UNSURE_POINTS,
  LOW_GIVING_VALUES,
  NO_ADS_CAP,
  NO_GIVING_CAP,
  ONGOING_AD_VALUES,
  SITE_CHECK_POINTS,
  WEAK_FLYERS_MAX,
  WEBSITE_UNKNOWN_POINTS,
  US_STATES,
  bands,
  categories,
  categoryCopy,
  categoryOrder,
  engagementMidpoints,
  engagementRateTiers,
  followerRatioTiers,
  questions,
  type CategoryId,
  type ChoiceQuestion,
  type Tier,
} from "@/data/scorecard";

export type FollowerCount = number | "unsure" | "none";

// What our own look at the parish's homepage showed (src/lib/websiteCheck.ts).
// Only set when the lookup confirmed the site and could read it.
export type SiteFindings = {
  url: string; // origin, e.g. https://stmonica.org
  mobile: boolean; // built to fit a phone screen
  give: boolean; // a Give/Donate link on the homepage
  signup: boolean; // a sign-up, register, or volunteer link, or a real form
  current: boolean; // secure (https) and dated this year
};

export const sitePassed = (s: SiteFindings) => [s.mobile, s.give, s.signup, s.current].filter(Boolean).length;

// How their flyers look, from the graphics on their own recent posts
// (parishProfile.ts). `seen` counts only flyers we could judge; `weak` ones
// look AI-made or poorly made.
export type FlyersSeen = { seen: number; weak: number };

// Most of the flyers we saw look weak. One flyer isn't enough to say.
export const flyersLookWeak = (a: Pick<ScorecardAnswers, "flyersSeen">) =>
  !!a.flyersSeen && a.flyersSeen.seen >= 2 && a.flyersSeen.weak * 2 > a.flyersSeen.seen;

export type ScorecardAnswers = {
  // Parish name from the first screen. Optional: report links made before
  // 2026-11-08 don't have it.
  parish?: string;
  // The parish lookup started from the first screen (scorecardLookup.ts).
  // The server uses its own copy of that lookup for the page-based answers.
  lookupId?: string;
  city: string;
  state: string;
  attendance: number;
  fbFollowers: FollowerCount;
  igFollowers: FollowerCount;
  engagement: string;
  growth: string;
  ads: string;
  frequency: string;
  homilyClips: string;
  // What most of their feed is (values from postTypes in data/scorecard).
  mainContent: string;
  // Who answers when the parish asks for volunteers or sign-ups.
  signups: string;
  // How people sign up for a ministry, event, or volunteer role.
  signupHow: string;
  // How most flyers are made.
  flyerMaker: string;
  // Share of monthly expenses online recurring giving covers.
  onlineGiving: string;
  // Our check of their homepage. Missing when we couldn't find or open it
  // (and on report links made before 2026-12-23).
  site?: SiteFindings;
  // Our look at their flyers. Missing when we couldn't see any.
  flyersSeen?: FlyersSeen;
};

export type ChoiceId = Exclude<
  keyof ScorecardAnswers,
  "parish" | "lookupId" | "city" | "state" | "attendance" | "fbFollowers" | "igFollowers" | "site" | "flyersSeen"
>;

const choiceQuestions = questions.filter(
  (q): q is ChoiceQuestion => q.kind === "choice",
);
function choiceFor(id: ChoiceId, value: string) {
  return choiceQuestions
    .find((q) => q.id === id)
    ?.choices.find((c) => c.value === value);
}

function choicePoints(id: ChoiceId, value: string): number {
  return choiceFor(id, value)?.points ?? 0;
}

export function choiceLabel(id: ChoiceId, value: string): string {
  return choiceFor(id, value)?.label ?? value;
}

function tierPoints(value: number, tiers: { min: number; points: number }[]) {
  return tiers.find((t) => value >= t.min)?.points ?? 0;
}

const known = (c: FollowerCount) => (typeof c === "number" ? c : c === "none" ? 0 : null);

function followerStats(a: ScorecardAnswers) {
  const fb = known(a.fbFollowers);
  const ig = known(a.igFollowers);
  const anyKnown = fb !== null || ig !== null;
  const total = (fb ?? 0) + (ig ?? 0);
  const ratio = anyKnown ? total / Math.max(1, a.attendance) : null;
  // Engagement is measured against the bigger account.
  const base = Math.max(fb ?? 0, ig ?? 0);
  const noAccounts = a.fbFollowers === "none" && a.igFollowers === "none";
  return { fb, ig, total, ratio, base, noAccounts };
}

function engagementRate(a: ScorecardAnswers): number | null {
  const { base } = followerStats(a);
  const mid = engagementMidpoints[a.engagement];
  if (!mid || base <= 0) return null;
  return mid / base;
}

export function scoreAnswers(a: ScorecardAnswers) {
  const { ratio, noAccounts } = followerStats(a);
  const rate = engagementRate(a);

  const followerPoints =
    ratio === null ? FOLLOWER_RATIO_UNSURE_POINTS : tierPoints(ratio, followerRatioTiers);
  const engagementPoints = noAccounts
    ? 0
    : rate === null
      ? ENGAGEMENT_UNSURE_POINTS
      : tierPoints(rate, engagementRateTiers);

  // The old posting (20) and give-before-you-ask (20) questions now make up
  // one 20-point piece, so they count half.
  const posting = choicePoints("frequency", a.frequency) + followerPoints + choicePoints("growth", a.growth);
  const giveFirst = choicePoints("homilyClips", a.homilyClips) + choicePoints("mainContent", a.mainContent) + engagementPoints;
  const byCategory: Record<CategoryId, number> = {
    content: Math.round((posting + giveFirst) / 2),
    ads: choicePoints("ads", a.ads),
    flyers: Math.min(
      choicePoints("flyerMaker", a.flyerMaker) + choicePoints("signupHow", a.signupHow) + choicePoints("signups", a.signups),
      invitationStatus(a).weakFlyers ? WEAK_FLYERS_MAX : Infinity,
    ),
    giving: choicePoints("onlineGiving", a.onlineGiving),
    website: a.site ? sitePassed(a.site) * SITE_CHECK_POINTS : WEBSITE_UNKNOWN_POINTS,
  };

  const rawTotal = Math.round(categoryOrder.reduce((sum, id) => sum + byCategory[id], 0));
  const cap = scoreCap(a);
  const total = cap ? Math.min(rawTotal, cap.at) : rawTotal;
  return {
    total,
    rawTotal,
    // Only reported when it actually lowered the score.
    cap: cap && rawTotal > cap.at ? cap : null,
    byCategory,
  };
}

export type ScoreCap = { at: number; reason: "noAds" | "noGiving" | "flyers" };

// Which of the core pieces are in place. See NO_ADS_CAP / NO_GIVING_CAP in
// data/scorecard.ts.
export function invitationStatus(
  a: Pick<ScorecardAnswers, "ads" | "onlineGiving" | "flyerMaker" | "signupHow" | "flyersSeen">,
) {
  const hasAds = ONGOING_AD_VALUES.includes(a.ads);
  const lowGiving = LOW_GIVING_VALUES.includes(a.onlineGiving);
  // Giving that covers all of the monthly expenses (Joe's recommendation).
  const fullGiving = a.onlineGiving === "all";
  // Their answer, or what we saw on their own posts.
  const weakFlyers = a.flyerMaker === "ai" || a.flyerMaker === "word" || flyersLookWeak(a);
  const easySignup = a.signupHow === "webForm" || a.signupHow === "metaForm";
  return { hasAds, lowGiving, fullGiving, weakFlyers, easySignup };
}

function scoreCap(a: ScorecardAnswers): ScoreCap | null {
  const o = invitationStatus(a);
  if (!o.hasAds) return { at: NO_ADS_CAP, reason: "noAds" };
  if (o.lowGiving) return { at: NO_GIVING_CAP, reason: "noGiving" };
  if (a.mainContent === "flyers") return { at: FLYERS_CAP, reason: "flyers" };
  return null;
}

// Where a key area stands, in plain words instead of a grade (Joe,
// 2026-12-30: letter grades made people feel bad and said nothing useful).
export type Standing = "yes" | "part" | "no";
export const STANDING_LABEL: Record<Standing, string> = {
  yes: "Working well",
  part: "Getting there",
  no: "Not in place yet",
};

export function areaStanding(id: CategoryId, a: ScorecardAnswers, points: number): Standing {
  const byPoints = ({ low: "no", mid: "part", high: "yes" } as const)[tierFor(points, categories[id].max)];
  // "Valuable" means homily clips or videos from the pastor (Joe,
  // 2026-12-30), so posting a lot without them is never "Working well".
  if (id === "content" && a.homilyClips !== "regularly" && byPoints === "yes") return "part";
  // Flyers people scroll past aren't working, however easy signing up is.
  if (id === "flyers" && invitationStatus(a).weakFlyers) return "no";
  return byPoints;
}

export function bandFor(score: number) {
  return bands.find((b) => score >= b.min) ?? bands[bands.length - 1];
}

function tierFor(points: number, max: number): Tier {
  const pct = points / max;
  return pct < 0.4 ? "low" : pct < 0.75 ? "mid" : "high";
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

function pct(rate: number) {
  const p = rate * 100;
  return p < 0.1 ? "less than 0.1%" : `${p < 10 ? p.toFixed(1) : Math.round(p)}%`;
}

// Lines that quote the parish's own answers back to them.
function factsFor(id: CategoryId, a: ScorecardAnswers, population: number | null): string[] {
  const s = followerStats(a);
  const lines: string[] = [];
  switch (id) {
    case "content": {
      lines.push(
        {
          rarely: "Posting a few times a month or less makes it easy for people to forget about you.",
          weekly: "Posting about once a week keeps you present, but it’s easy to miss.",
          few: "Posting 2–3 times a week is close; 3 to 5 is the goal.",
          daily: "You post daily or close to it.",
        }[a.frequency] ?? "",
      );
      if (s.noAccounts) {
        lines.push("Without a Facebook page or Instagram, people have nowhere to see the parish’s posts.");
      } else if (s.ratio !== null) {
        const where =
          s.fb === null ? "on Instagram" : s.ig === null ? "on Facebook" : "across Facebook and Instagram";
        lines.push(
          `You have about ${fmt(s.total)} followers ${where} for ${fmt(a.attendance)} people at weekend Mass.`,
        );
      }
      lines.push(
        {
          shrinking: "Your follower count is shrinking compared to a year ago.",
          flat: "Your follower count has stayed about the same over the past year.",
          little: "Your follower count is growing a little.",
          fast: "Your follower count is growing fast.",
          unsure: "You’re not sure whether your following is growing.",
        }[a.growth] ?? "",
      );
      lines.push(
        {
          no: "The parish doesn’t post homily clips.",
          occasionally: "Homily clips are posted only occasionally.",
          regularly: "You post homily clips every week.",
        }[a.homilyClips] ?? "",
      );
      lines.push(
        {
          value: "Most of what you post is helpful video.",
          connection: "Most of what you post is about the pastor, staff, or the parish\u2019s story.",
          activity: "Most of what you post is photos from parish life.",
          flyers: "Most of what you post is graphics announcing events and updates.",
        }[a.mainContent] ?? "",
      );
      const rate = engagementRate(a);
      if (!s.noAccounts && rate !== null) {
        lines.push(
          `A typical post gets ${choiceLabel("engagement", a.engagement).toLowerCase()} likes and comments, about ${pct(rate)} of your ${fmt(s.base)} followers.`,
        );
      }
      break;
    }
    case "ads": {
      lines.push(
        {
          none: "You’re not running paid ads, so the parish’s asks mostly reach people who already follow you.",
          boosted: "Boosting the occasional post helps for a day or two, but it doesn’t keep the ask in front of people.",
        }[a.ads] ?? `You’re running ads (${choiceLabel("ads", a.ads).replace(/^Yes, /, "")}).`,
      );
      if (population) lines.push(`About ${fmt(population)} people live in ${a.city}.`);
      break;
    }
    case "flyers": {
      lines.push(
        {
          designer: "A designer or a volunteer with design skills makes most of your flyers.",
          templates: "Staff make most of your flyers from templates.",
          ai: "Most of your flyers are made with AI tools. Those tend to look like ads, and people scroll right past them.",
          word: "Most of your flyers are Word documents or bulletin scans, which are hard to read on a phone.",
          unsure: "You’re not sure how most of your flyers are made.",
        }[a.flyerMaker] ?? "",
      );
      if (a.flyersSeen && a.flyersSeen.seen >= 2) {
        const { seen, weak } = a.flyersSeen;
        lines.push(
          weak
            ? `We looked at ${seen} flyers from your recent posts, and ${weak} of them would be easy to scroll past.`
            : `We looked at ${seen} flyers from your recent posts, and they look good.`,
        );
      }
      lines.push(
        {
          office: "To sign up, people call or email the parish office.",
          paper: "To sign up, people use a paper or bulletin sign-up.",
          webForm: "People can sign up with an online form on your website.",
          metaForm: "People can sign up with a form right inside Facebook or Instagram.",
        }[a.signupHow] ?? "",
      );
      lines.push(
        {
          sameFew: "When the parish asks, mostly the same few people answer.",
          someNew: "When the parish asks, some new faces answer.",
          lotsNew: "When the parish asks, lots of new faces answer.",
          unsure: "You’re not sure who usually answers when the parish asks.",
        }[a.signups] ?? "",
      );
      break;
    }
    case "giving": {
      lines.push(
        {
          none: "Online recurring giving covers almost none of the parish’s monthly expenses.",
          under25: "Online recurring giving covers less than a quarter of the parish’s monthly expenses.",
          half: "Online recurring giving covers about half of the parish’s monthly expenses.",
          most: "Online recurring giving covers most of the parish’s monthly expenses.",
          all: "Online recurring giving covers all of the parish’s monthly expenses.",
          unsure: "You’re not sure how much of the monthly expenses online recurring giving covers.",
        }[a.onlineGiving] ?? "",
      );
      if (a.onlineGiving !== "all") lines.push("We recommend it cover all of them, apart from the Sunday offertory.");
      break;
    }
    case "website": {
      // Nothing to say when we couldn't check it.
      if (a.site) lines.push(...siteLines(a.site));
      break;
    }
  }
  return lines.filter(Boolean);
}

// Plain lines about their homepage, for the report and the letter. Kind and
// concrete: what's there or missing, never "your site is bad".
export function siteLines(s: SiteFindings): string[] {
  return [
    s.mobile ? "Your homepage fits a phone screen." : "Your homepage isn’t built to fit a phone screen.",
    s.give ? "There’s a Give link right on the homepage." : "We couldn’t find a Give button on your homepage.",
    s.signup
      ? "People can find a way to sign up for something from the homepage."
      : "We didn’t see a way to sign up for anything on your homepage.",
    s.current ? "The homepage looks up to date." : "We didn’t see anything dated this year on your homepage.",
  ];
}

export type CategoryResult = {
  id: CategoryId;
  label: string;
  points: number;
  max: number;
  tier: Tier;
  standing: Standing;
  // false for the website piece when we couldn't find or open their site
  // (it gets WEBSITE_UNKNOWN_POINTS and shows as "Not checked yet").
  checked: boolean;
  status: string;
  facts: string[];
  fix: string;
};

export type ScorecardReport = {
  score: number;
  // Sum of the category points, before any cap.
  rawScore: number;
  cap: ScoreCap | null;
  band: (typeof bands)[number];
  population: number | null;
  categories: CategoryResult[];
  priorities: CategoryResult[];
};

export function buildReport(a: ScorecardAnswers, population: number | null): ScorecardReport {
  const { total, rawTotal, cap, byCategory } = scoreAnswers(a);
  const results: CategoryResult[] = categoryOrder.map((id) => {
    const max = categories[id].max;
    const points = byCategory[id];
    const tier = tierFor(points, max);
    return {
      id,
      label: categories[id].label,
      points,
      max,
      tier,
      standing: areaStanding(id, a, points),
      checked: id !== "website" || !!a.site,
      status: categoryCopy[id].status[tier],
      facts: factsFor(id, a, population),
      fix: categoryCopy[id].fix,
    };
  });
  // Weakest first by share of points; bigger categories win ties. Categories
  // already scoring "high" don't need fixing, so a strong parish may get
  // fewer than 3 (or none).
  const priorities = [...results]
    .filter((c) => c.tier !== "high" && c.checked)
    .sort((x, y) => x.points / x.max - y.points / y.max || y.max - x.max)
    .slice(0, 3);
  return {
    score: total,
    rawScore: rawTotal,
    cap,
    band: bandFor(total),
    population,
    categories: results,
    priorities,
  };
}

// Plain-text version for the lead notification (email + Zapier).
export function reportToText(r: ScorecardReport): string {
  const out = [
    `Score: ${r.score}/100 (${r.band.label})`,
    "",
    "Top priorities:",
    ...(r.priorities.length
      ? r.priorities.map((p, i) => `${i + 1}. ${p.label}: ${p.fix}`)
      : ["None. Every category scored strong."]),
    "",
  ];
  for (const c of r.categories) {
    if (!c.checked) {
      out.push(`${c.label}: ${c.points}/${c.max} (not checked, half credit)`, "");
      continue;
    }
    out.push(`${c.label}: ${STANDING_LABEL[c.standing]} (${c.points}/${c.max})`, `  ${c.status}`, ...c.facts.map((f) => `  - ${f}`), "");
  }
  return out.join("\n");
}

// Where the report email's booking button points: the Parish Growth page's
// "Before You Book" section, which explains the pastor must join the call.
// Scorecard booking links (report PDF + cover email) go to the scorecard
// summary page's embedded calendar, so site tracking still runs.
export const SCORECARD_BOOKING_URL = "https://parishmediacompany.com/scorecard/summary#book";

// Same link with the lead's name, so the calendar fills it in (name only:
// no email address in a link that can be forwarded or logged).
export function scorecardBookingUrl(name?: string | null): string {
  const n = (name ?? "").trim().slice(0, 120);
  return n
    ? `https://parishmediacompany.com/scorecard/summary?name=${encodeURIComponent(n)}#book`
    : SCORECARD_BOOKING_URL;
}

// "saint paul" → "Saint Paul", so the report reads cleanly.
export function titleCase(s: string): string {
  return s.replace(/\s+/g, " ").replace(/(^|[\s-])(\p{L})/gu, (_, sep, ch) => sep + ch.toUpperCase());
}

// Validates untrusted answers (from the client) before scoring on the server.
export function parseAnswers(raw: unknown): ScorecardAnswers | null {
  if (!raw || typeof raw !== "object") return null;
  let r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim().slice(0, 100) : "");
  const count = (v: unknown): FollowerCount | null =>
    v === "unsure" || v === "none"
      ? v
      : typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 10_000_000
        ? Math.round(v)
        : null;

  const city = titleCase(str(r.city));
  const state = str(r.state);
  const attendance = typeof r.attendance === "number" ? Math.round(r.attendance) : NaN;
  const fbFollowers = count(r.fbFollowers);
  const igFollowers = count(r.igFollowers);
  if (!city || !US_STATES.some(([abbr]) => abbr === state)) return null;
  if (!(attendance >= 1 && attendance <= 100_000)) return null;
  if (fbFollowers === null || igFollowers === null) return null;
  // Report links made before 2026-11-03 carry the old pick-all-that-apply
  // "contentMix" answer instead of "mainContent". Map it to the best type
  // they picked so those links keep working.
  if (r.mainContent === undefined && Array.isArray(r.contentMix)) {
    const mix = r.contentMix as unknown[];
    r = {
      ...r,
      mainContent: ["value", "connection", "activity", "flyers"].find((v) => mix.includes(v)) ?? "flyers",
    };
  }

  // Report links made before the 2026-12-21 reframe carry the old newcomer
  // answers (inquirers, nextStep, followUp) and none of the new ones. Fill
  // the new ones so those links keep working.
  if (r.signups === undefined && r.inquirers !== undefined) {
    r = {
      ...r,
      signups: "unsure",
      signupHow: r.nextStep === "metaForm" ? "metaForm" : r.nextStep === "planVisit" || r.nextStep === "contactForm" ? "webForm" : "office",
      flyerMaker: "unsure",
      onlineGiving: "unsure",
    };
  }

  const choices = {} as Record<ChoiceId, string>;
  for (const q of choiceQuestions) {
    const v = str(r[q.id]);
    if (!q.choices.some((c) => c.value === v)) return null;
    choices[q.id as ChoiceId] = v;
  }
  const parish = str(r.parish).slice(0, 120) || undefined;
  const lookupId = /^[0-9a-f-]{36}$/.test(str(r.lookupId)) ? str(r.lookupId) : undefined;
  const site = parseSite(r.site);
  const flyersSeen = parseFlyersSeen(r.flyersSeen);
  return { parish, lookupId, city, state, attendance, fbFollowers, igFollowers, ...choices, ...(site ? { site } : {}), ...(flyersSeen ? { flyersSeen } : {}) };
}

function parseFlyersSeen(v: unknown): FlyersSeen | undefined {
  if (!v || typeof v !== "object") return undefined;
  const { seen, weak } = v as Record<string, unknown>;
  if (!Number.isInteger(seen) || !Number.isInteger(weak)) return undefined;
  const s = seen as number;
  const w = weak as number;
  return s >= 1 && s <= 50 && w >= 0 && w <= s ? { seen: s, weak: w } : undefined;
}

function parseSite(v: unknown): SiteFindings | undefined {
  if (!v || typeof v !== "object") return undefined;
  const o = v as Record<string, unknown>;
  const url = typeof o.url === "string" ? o.url.trim().slice(0, 200) : "";
  if (!/^https?:\/\/[^\s/]+$/i.test(url)) return undefined;
  const flags = ["mobile", "give", "signup", "current"] as const;
  if (!flags.every((k) => typeof o[k] === "boolean")) return undefined;
  return { url, mobile: o.mobile as boolean, give: o.give as boolean, signup: o.signup as boolean, current: o.current as boolean };
}
