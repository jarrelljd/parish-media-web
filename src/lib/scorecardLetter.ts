// The scorecard letter: a personal, signed letter from Joe, written fresh for
// each parish by OpenAI from (1) the problems the rules picked, (2) the quiz
// answers, and (3) what the parish lookup found on their pages.
//
// Sources Joe approved (both Claude Docs, 2026-11-08):
//   - Scorecard Letter Voice Guide: greeting, structure, tone, fixed closing.
//   - Scorecard Diagnosis Rulebook: what counts as a problem, the plain
//     "why it matters" lines, approved proof, the Ad Library rule.
//
// Layout (Joe, 2026-11-16): intro, the top 1–3 problems as numbered key
// findings (each: the evidence, then why it matters), the booking CTA,
// what's working, then "Where I'd start": one first step on social media and
// why (Joe, 2026-11-19; it replaced separate "first thing I'd fix" and "this
// week" sections). The findings aren't repeated in a second
// detailed pass (Joe found that repetitive). No video or resource links.
//
// What stays in code (never written by the AI): which problems the letter
// covers and their order, the finding titles, which first step to recommend,
// the greeting, the CTA, the fixed closing, the signature, and the score in
// the Re: line. The AI writes the intro, the findings, what's working, the
// next step, and one line for the cover email.
//
// Since 2026-12-30 (Joe) the middle of the letter is "The 5 key areas of
// engagement": a plain standing for each (Working well / Getting there / Not
// in place yet, from code) and a short paragraph of real feedback written for
// that parish. No letter grades and no points per area.
//
// Every number the AI writes must appear in the facts we gave it; otherwise
// we ask again, then fall back to a plain template letter built from the
// same facts. The letter is written once, at opt-in, and travels inside the
// signed PDF link (scorecardLink.ts), so the PDF never changes.

import { proof } from "@/data/scorecard";
import { holidayVisitors, upcomingChurchDates } from "@/lib/churchCalendar";
import { judgedFlyers, mainFeed, profileStats, type ParishProfile, type PostType, type ProfilePost } from "@/lib/parishProfile";
import type { CategoryId } from "@/data/scorecard";
import { STANDING_LABEL, choiceLabel, flyersLookWeak, invitationStatus, siteLines, type ScorecardAnswers, type Standing } from "@/lib/scorecard";
import type { ScorecardDoc } from "@/lib/scorecardReport";

// ---------------------------------------------------------------------------
// Types (kept short: the letter rides inside the signed link)
// ---------------------------------------------------------------------------

export type EvidencePost = {
  d: string; // "Oct 12"
  p: "fb" | "ig";
  t: PostType | null;
  r: number; // likes + comments
  v: boolean; // video
};

export type LetterEvidence = {
  posts: EvidencePost[]; // newest first, up to 9
  web: string | null; // website host
  fb: number | null | false; // followers, null unknown, false = not found
  ig: number | null | false;
  ads: "none" | null; // only "none" when the quiz agrees (Ad Library rule)
};

export type LetterFinding = {
  t: string; // title, from the rules
  s: string; // two sentences: the key evidence, then why it matters
};

// The five pieces (Joe, 2026-12-21, Parish Invitation Scorecard): steady
// posting, posts that give before they ask, ads for key asks, flyers that
// make saying yes easy, and online giving that covers the monthly bills.
export type PathStatus = "yes" | "part" | "no";
// piece, status, what we saw. Letters from 2026-12-23 to 2026-12-30 also
// carry a letter grade, which we no longer print.
export type PathStep = { k: string; s: PathStatus; n: string };

// One of the five key areas: where it stands (code) and the feedback on it.
export type LetterArea = { k: string; s: Standing | "unchecked"; t: string };

// Letters from 2026-12-30: intro, the five key areas, "Where I'd start",
// and one result that fits.
export type ScorecardLetter = {
  v: 4;
  src: "ai" | "template";
  intro: string;
  areas: LetterArea[]; // always five, in AREA_TITLES order
  next: string; // "Where I'd start"
  proof: string;
  cover: string;
  ev?: LetterEvidence;
};

// Letters from 2026-12-21 to 2026-12-30: intro, the five-piece checklist, the piece
// that matters most, proof, what's working (only when it's real), and
// "Where I'd start".
export type LetterV3 = {
  v: 3;
  src: "ai" | "template";
  intro: string;
  path: PathStep[]; // code, never the AI
  gapT: string; // the top problem's title (code); "" when nothing's missing
  gap: string; // the piece that matters most, with their numbers vs. Joe's benchmarks
  proof: string; // one or two approved results that fit
  working: string; // "" when there's nothing real to praise
  next: string; // "Where I'd start"
  cover: string;
  ev?: LetterEvidence;
};

// Letters from 2026-11-16 to 2026-12-21: numbered key findings.
export type LetterV2 = {
  v: 2;
  src: "ai" | "template";
  intro: string;
  findings: LetterFinding[]; // 0–3, in the rules' order
  working: string; // what's working, 1–2 sentences
  next: string; // "Where I'd start": the one first step and why
  feed?: string; // fixed: what the feed should look like each week (the core four), printed after `next`
  now?: string; // letters before 2026-11-19 only: a separate "this week" action
  cover: string; // the biggest problem in plain words, for the cover email
  ev?: LetterEvidence;
};

// Letters written before 2026-11-16 (flowing paragraphs + video links).
// Old report links still render them, minus the video list.
export type LegacyLetter = {
  v: 1;
  src: "ai" | "template";
  body: string[];
  cover: string;
  res?: unknown;
  ev?: LetterEvidence;
};

export type AnyLetter = ScorecardLetter | LetterV3 | LetterV2 | LegacyLetter;

// The letter as plain paragraphs (Joe's notification email).
export function letterPlainText(l: AnyLetter): string[] {
  if (l.v === 1) return l.body;
  if (l.v === 2)
    return [l.intro, ...l.findings.map((f, i) => `${i + 1}. ${f.t}. ${f.s}`), l.working, `Where I'd start: ${l.next}`, ...(l.feed ? [l.feed] : [])];
  if (l.v === 4)
    return [
      l.intro,
      ...l.areas.map((x, i) => `${i + 1}. ${x.k} (${areaStandingLabel(x.s)}): ${x.t}`),
      `Where I'd start: ${l.next}`,
      l.proof,
    ];
  const mark = { yes: "[yes]", part: "[partly]", no: "[missing]" } as const;
  return [
    l.intro,
    l.path.map((p) => `${mark[p.s]} ${p.k}: ${p.n}`).join("\n"),
    pathSummary(l.path),
    ...(l.gapT ? [`${l.gapT}. ${l.gap}`] : []),
    l.proof,
    ...(l.working ? [`What's working: ${l.working}`] : []),
    `Where I'd start: ${l.next}`,
  ];
}

// ---------------------------------------------------------------------------
// Greeting, CTA, closing, where to start
// ---------------------------------------------------------------------------

const PRIEST_TITLES = /^(fr|father|rev|reverend|msgr|monsignor)\.?$/i;
const DEACON_TITLES = /^(deacon|dcn|deac)\.?$/i;

// How to name a staff member in a letter or email to their pastor: the
// name from their greeting ("Maria", "Deacon Mike"), else their full name.
export function staffNameFor(name: string, role: string): string {
  const hi = letterGreeting(name, role);
  return hi.startsWith("Hi ") && hi !== "Hi Father," ? hi.slice(3, -1) : name.trim() || "Your staff member";
}

// "Hi Father," / "Hi Fr. John," / "Hi Deacon Mike," / "Hi Maria," per the voice guide.
export function letterGreeting(name: string, role: string): string {
  const words = name.split(",")[0].trim().split(/\s+/).filter((w) => /\p{L}/u.test(w));
  const tidy = (w: string) => (w === w.toLowerCase() || w === w.toUpperCase() ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w);
  const first = words[1] ? tidy(words[1].replace(/[.,]/g, "")) : "";
  if (words[0] && PRIEST_TITLES.test(words[0])) return first && words.length > 2 ? `Hi Fr. ${first},` : "Hi Father,";
  if (words[0] && DEACON_TITLES.test(words[0])) return first ? `Hi Deacon ${first},` : "Hi Deacon,";
  if (role === "Pastor" || role === "Parochial Vicar") return "Hi Father,";
  if (words[0] && /^(sr|sister|br|brother)\.?$/i.test(words[0]) && first) return `Hi ${/^s/i.test(words[0]) ? "Sister" : "Brother"} ${first},`;
  if (words[0] && /^(mr|mrs|ms|dr)\.?$/i.test(words[0])) return first ? `Hi ${first},` : "Hello,";
  return words[0] ? `Hi ${tidy(words[0])},` : "Hello,";
}

// Linked words in the closing (no printed web address; Joe, 2026-11-16).
export const BOOKING_LINK_TEXT = "pick a time here";

// The CTA right after the key findings (Joe's copy, 2026-11-16).
export const FINDINGS_CTA = {
  lead: "Want help deciding what to fix first?",
  link: "Book a free Parish Growth Review",
  rest: "and we’ll walk through your scorecard, identify the highest-priority opportunity, and map the next 90 days for your parish.",
};

// "Where I'd start" (Joe, 2026-11-19): the one first step, always something
// on social media. Decided here in code; the AI only writes it up.
// Since the 2026-12-21 reframe (Parish Invitation Scorecard):
//   1. No ongoing ads (none, or a boosted post or two): ads for one key
//      ministry, event, or volunteer role, with a form inside the app.
//      Small ads (under $250/month) count as ongoing but are only partway.
//   2. Online recurring giving covers less than a quarter of the monthly
//      expenses, or they're not sure: a giving campaign.
//   3. Otherwise the top gap: the website (2026-12-23, only from our own
//      check of their homepage), weekly homily clips, the core four, or flyers.
//   4. Nothing major wrong: a giving campaign until online giving covers
//      all of the monthly expenses (Joe's recommendation), or for one clear
//      parish need when it already does.
// `text` is the step as the template letter prints it; the AI rewrites it.
// `feed` (Joe, 2026-11-21): a fixed line or two on what the feed should look
// like each week (the core four) and why, printed right after the step.
export type StartStep = { step: string; why: string; text: string; feed?: string };

// The booking box in the letter (Joe, 2026-12-21: make the call concrete).
export function pathCta(parish: string) {
  return {
    lead: "Want help putting the missing pieces in place?",
    link: "Book a free Parish Growth Review",
    rest: `and I’ll walk you through exactly how we’d set up the missing pieces for ${parish}, and what the first 30 days would look like.`,
  };
}

// The weekly feed (the core four), printed on the "What we found" page.
export const FEED_WEEK =
  "A healthy week of posts (3 to 5 in all): one homily clip, one story about Father, the staff, or the parish, one photo post from parish life, and one flyer. The first three build the goodwill that makes the flyer work.";

const FEED_FOUR =
  "one homily clip, one story post (about Father, the staff, or the parish), one social proof post (photos of parish life), and one flyer";
// After an ads step: the feed is also what people check before they sign up.
const FEED_WITH_ADS = `Alongside that, here’s what your feed should look like each week: ${FEED_FOUR}. The first three build goodwill, so when the flyer asks, people say yes. It helps the ads too. Someone who sees an ad will often check your page first, and homilies and photos of parish life tell them they’ll be welcome.`;
// After the homily clip step: the clip is the first of the four.
const FEED_AFTER_CLIP = `That clip is the first of four posts your feed should have each week: ${FEED_FOUR}. The first three build goodwill, so when the flyer asks, people say yes. Once the clip is a habit, add the other three.`;

const GIVING_PAGE =
  "a proper giving page with a short video about the parish, a thank-you page, and a giving form right on the page";

export function whereToStart(
  a: Pick<ScorecardAnswers, "ads" | "onlineGiving" | "flyerMaker" | "signupHow" | "homilyClips" | "site" | "flyersSeen">,
  problems: { id: string }[],
): StartStep {
  const o = invitationStatus(a);
  const top = problems[0]?.id;
  if (!o.hasAds) {
    return {
      step: "Run ads on Facebook and Instagram for one key ministry, event, or volunteer role at a time, with a short sign-up form right inside the app.",
      why: "Regular posts reach only some of the people who follow the page, mostly the ones who already say yes. An ad puts one clear ask in front of the right people in the parish and nearby, and the form lets them say yes in seconds.",
      text: "I’d start by running ads on Facebook and Instagram for one key ministry, event, or volunteer role at a time, with a short sign-up form right inside the app, so people can say yes in seconds. Parishes we work with usually start at about $20 a day. Your posts reach only some of your followers; an ad puts the ask in front of the right people in the parish and nearby.",
      feed: FEED_WITH_ADS,
    };
  }
  if (o.lowGiving || a.onlineGiving === "unsure") {
    return {
      step: `Run a giving campaign: set up ${GIVING_PAGE}, then invite parishioners to give monthly with ads on Facebook and Instagram.`,
      why: "Fewer people carry cash, so the offertory alone can't carry the parish. Monthly gifts set up online come in every month. We recommend online recurring giving cover all of the parish's monthly expenses, apart from the Sunday offertory.",
      text: `I’d start with a giving campaign. That means ${GIVING_PAGE}, and then inviting parishioners to give monthly with ads on Facebook and Instagram. Fewer people carry cash these days, and monthly gifts set up online come in whether or not someone makes it to Mass that Sunday. We recommend online recurring giving cover all of the parish’s monthly expenses, apart from the offertory.`,
    };
  }
  if (top === "website" && a.site) {
    const s = a.site;
    const need = [
      !s.mobile && "works on a phone",
      !s.give && "has a Give button at the top",
      !s.signup && "gives people one easy way to sign up for what’s coming up",
    ].filter(Boolean) as string[];
    const list = need.length
      ? need.length === 1
        ? need[0]
        : `${need.slice(0, -1).join(", ")}${need.length > 2 ? "," : ""} and ${need[need.length - 1]}`
      : "is up to date, with a Give button and an easy way to sign up";
    return {
      step: `Rebuild the website's homepage around the parish's asks, so it ${list}.`,
      why: "Most people who hear about something at the parish, from an ad, a flyer, or a friend, check the website on their phone before they say yes. If giving or signing up takes more than a tap or two, many of them stop there.",
      text: `I’d start with the website. The homepage should be built around the parish’s asks, so it ${list}. Most people who hear about something at the parish check the website on their phone before they say yes, and if giving or signing up takes more than a tap or two, many of them stop there. We’ll build a free preview of a new parish website in 3 business days, so you can see the difference before deciding anything.`,
    };
  }
  if ((top === "nurture" || top === "quietFeed") && a.homilyClips !== "regularly") {
    return {
      step: "Film the homily every Sunday and post a short clip of it every week on Facebook and Instagram (a phone on a tripod is enough to start).",
      why: "A homily clip gives people something for free every week. That goodwill is what makes people say yes when the parish asks.",
      text: "I’d start by filming the homily every Sunday and posting a short clip of it every week on Facebook and Instagram. A phone on a tripod is enough to start. Each clip gives people something for free, and that goodwill is what makes them say yes when the parish asks.",
      feed: FEED_AFTER_CLIP,
    };
  }
  if (top === "nurture" || top === "frequency" || top === "quietFeed") {
    return {
      step: "Post the core four every week on Facebook and Instagram: one homily clip, one story post, one social proof post, and one flyer.",
      why: "The homily clip, the story, and the photos of parish life build the goodwill that makes the flyer (the ask) work.",
      text: "I’d start by posting the core four every week on Facebook and Instagram: one homily clip, one story post, one social proof post, and one flyer. The first three build the goodwill that makes the flyer work.",
    };
  }
  if (top === "flyers") {
    return {
      step: "Make every flyer for Facebook and Instagram look like the parish and easy to read on a phone, with one simple next step: a short sign-up form right inside the app.",
      why: a.flyerMaker === "ai"
        ? "AI-made graphics tend to look like ads, and people scroll right past them. A flyer that looks like the parish, with one easy way to say yes, gets answered."
        : o.easySignup
          ? "People decide in a second or two whether to stop on a flyer. One that looks like the parish and reads easily gets answered."
          : "When saying yes takes a phone call or a paper sheet, many people who meant to sign up never do. One easy step on their phone fixes that.",
      text: `I’d start with the flyers. Every flyer on Facebook and Instagram should look like the parish, be easy to read on a phone, and have one simple next step: a short sign-up form right inside the app. ${
        a.flyerMaker === "ai"
          ? "AI-made graphics tend to look like ads, and people scroll right past them."
          : o.easySignup
            ? "People decide in a second or two whether to stop on a flyer."
            : "When saying yes takes a phone call or a paper sheet, many people who meant to sign up never get around to it."
      }`,
    };
  }
  if (!o.fullGiving) {
    return {
      step: `Run a giving campaign to grow online recurring giving until it covers all of the monthly expenses: ${GIVING_PAGE}, with ads on Facebook and Instagram inviting parishioners to give monthly.`,
      why: "The other pieces are in place, so the parish has the goodwill to ask. We recommend online recurring giving cover all of the monthly expenses, apart from the Sunday offertory.",
      text: `Since the other pieces are in place, I’d start on a giving campaign to grow online recurring giving until it covers all of the monthly expenses. That means ${GIVING_PAGE}, with ads on Facebook and Instagram inviting parishioners to give monthly. The parish has earned the right to ask.`,
    };
  }
  return {
    step: "Keep posting the core four every week, and run a giving campaign on Facebook and Instagram for one clear parish need: a short, well-made video sent to a simple giving page.",
    why: "Every piece is in place, so the parish has the goodwill and the reach to take on a bigger ask.",
    text: "I’d keep posting the core four every week and add a giving campaign on Facebook and Instagram for one clear parish need: a short, well-made video sent to a simple giving page. With every piece in place, the parish has the goodwill to take on a bigger ask.",
  };
}

// The fixed closing from the voice guide, after the advice. Only the parish
// changes.
export function fixedClosing(parish: string, isPastor: boolean): string[] {
  // Short, since the booking CTA already sits right after the key findings.
  return [
    "You can absolutely fix all of this in-house. But let’s be honest: it takes a handful of skills (editing video, designing flyers, running targeted ads, and building a giving page that works), and most parish teams are already busy serving the parish. So you have two choices: keep going as you are, or have someone build and run it for you.",
    `If it’s the second, that’s exactly what we do. A free Parish Growth Review is the first step: we’ll go over this letter together, pick the highest-priority opportunity, and map out the next 90 days for ${parish}. It’s yours to keep whether we work together or not.${
      isPastor ? "" : " We do ask that your pastor join the call."
    } You can ${BOOKING_LINK_TEXT}.`,
  ];
}

// ---------------------------------------------------------------------------
// Facebook engagement rate (Joe, 2026-11-10)
// ---------------------------------------------------------------------------
// A typical post's likes + comments as a share of Facebook followers. Facebook
// only: parish Instagram accounts behave differently. Bigger pages naturally
// get a smaller share, so the cutoffs relax as the page grows. It's proof for
// the nurture or posting problem, never a problem of its own (unless nothing
// else explains it). The letter never calls a page "dead".

export type EngagementBand = "low" | "underperforming" | "fine" | "strong";

// Joe (2026-12-21): 2 to 3 likes and comments per post for every 100
// followers is good for a parish, on Facebook and Instagram alike. It
// depends on the post: homilies, stories and group photos do more, flyers
// do poorly.
export function engagementBand(_followers: number, ratePct: number): EngagementBand {
  if (ratePct > 5) return "strong";
  if (ratePct >= 2) return "fine";
  if (ratePct >= 1) return "underperforming";
  return "low";
}

// A friendly round number for "a healthy page that size would see about…".
const roughly = (n: number) => (n >= 100 ? Math.round(n / 10) * 10 : n >= 20 ? Math.round(n / 5) * 5 : Math.max(1, Math.round(n)));

export function pageEngagement(profile: ParishProfile, platform: "facebook" | "instagram") {
  const followers = profile[platform]?.followers;
  const posts = profile.posts.filter((p) => p.platform === platform);
  if (!followers || followers < 50 || posts.length < 4) return null;
  const sorted = posts.map((p) => p.likes + p.comments).sort((x, y) => x - y);
  const typical = sorted[Math.floor(sorted.length / 2)]; // median, so one big post doesn't hide a quiet feed
  const ratePct = (typical / followers) * 100;
  const band = engagementBand(followers, ratePct);
  const [lo, hi] = [roughly(followers * 0.02), roughly(followers * 0.03)];
  const name = platform === "facebook" ? "Facebook page" : "Instagram account";
  return {
    platform,
    followers,
    postsCounted: posts.length,
    typicalLikesAndCommentsPerPost: typical,
    healthyForThisSize: `${lo} to ${hi}`,
    plainLine: `About ${followers.toLocaleString("en-US")} people follow the ${name}, and a typical post gets ${typical} likes and comments. A healthy parish page that size usually sees about ${lo} to ${hi}.`,
    band,
    meaning: {
      low: "Most of the people following the page aren't seeing the posts: when few people respond, the app shows a post to fewer people. Say it plainly and kindly; never call the page dead.",
      underperforming: "Below healthy: people follow the page, but fewer respond than they should, so the app shows the posts to fewer of them.",
      fine: "Healthy. Don't raise it as a problem; it can go in what's working.",
      strong: "Followers respond very well. Worth a sentence in what's working.",
    }[band],
  };
}

// The main page's engagement: Facebook, or Instagram when there's no Facebook.
export function facebookEngagement(profile: ParishProfile) {
  return pageEngagement(profile, "facebook") ?? pageEngagement(profile, "instagram");
}

// ---------------------------------------------------------------------------
// The 5 key areas of engagement (Joe, 2026-12-30)
// ---------------------------------------------------------------------------

export const AREA_IDS = ["content", "ads", "flyers", "giving", "website"] as const satisfies readonly CategoryId[];
export type AreaId = (typeof AREA_IDS)[number];

export const AREAS_HEADING = "The 5 key areas of engagement";
export const AREA_TITLES: Record<AreaId, string> = {
  content: "Consistently posting valuable content",
  ads: "Asking with ads",
  flyers: "Flyers people answer",
  giving: "Making giving easy",
  website: "A website that gets people to say yes",
};

export const areaStandingLabel = (s: LetterArea["s"]) => (s === "unchecked" ? "Not checked yet" : STANDING_LABEL[s]);

// Printed when we couldn't find or open their website (never the AI).
const WEBSITE_UNCHECKED =
  "I couldn’t get a good look at your website, so I won’t guess. What matters is that it fits a phone, has a Give button at the top, and gives people one easy way to sign up for what’s coming up. We can look at it together on a call.";

// What healthy looks like. Every number is one of Joe's benchmarks.
const AREA_STANDARD: Record<AreaId, string> = {
  content:
    "Valuable means homily clips or videos from the pastor: free spiritual guidance people can use. A clip every week is the key, with stories and photos from parish life around it, 3 to 5 posts a week in all.",
  ads: "Ads running all the time for one key ministry, event, or volunteer role at a time, with a short sign-up form inside Facebook or Instagram.",
  flyers:
    "Flyers usually go in the bulletin and on social media, so the same flyer has to work in both. It looks like the parish, reads easily on a phone, and has one simple way to sign up.",
  giving: "Online recurring giving that covers all of the monthly expenses, apart from the Sunday offertory.",
  website: "A homepage that fits a phone, with a Give button at the top and one easy way to sign up for what's coming up.",
};

export type AreaFacts = {
  id: AreaId;
  title: string;
  standing: LetterArea["s"];
  whatWeSaw: string[]; // spoken to the reader; safe to print
  nextMove: string;
};

// `clipsStale`: their pages show no homily clip or pastor video lately, so
// the area isn't "Working well" even if they told us clips go up every week.
export function buildAreas(doc: ScorecardDoc, clipsStale = false): AreaFacts[] {
  return AREA_IDS.map((id) => {
    const c = doc.report.categories.find((x) => x.id === id)!;
    return {
      id,
      title: AREA_TITLES[id],
      standing: !c.checked ? "unchecked" : id === "content" && clipsStale && c.standing === "yes" ? "part" : c.standing,
      // The response line carries a percentage, which the letter never uses.
      whatWeSaw: c.facts.filter((f) => !/%/.test(f)),
      nextMove: c.fix,
    };
  });
}

// Letters before 2026-12-30: the line under the checklist (code, so Joe's story is told the same way).
export function pathSummary(path: PathStep[]): string {
  const have = path.filter((p) => p.s === "yes").length;
  const part = path.filter((p) => p.s === "part").length;
  const words = ["none", "one", "two", "three", "four", "five"];
  // Four rows when we couldn't check the website, so "these" not "the five".
  const all = path.length === 5 ? "the five pieces" : "these pieces";
  if (have === path.length)
    return `${path.length === 5 ? "All five pieces are" : "All of these pieces are"} in place. That’s rare, and it means the parish is ready for bigger asks.`;
  const lead =
    have === 0
      ? part
        ? `None of ${all} is fully in place yet, though ${part === 1 ? "one is" : `${words[part]} are`} partway there.`
        : `None of ${all} is in place yet.`
      : `You have ${words[have]} of ${all} in place${part ? `, and ${part === 1 ? "one more is" : `${words[part]} more are`} partway there` : ""}.`;
  return `${lead} That’s not anyone falling short. Nobody hands a parish these pieces, and most parish teams are busy serving the parish. We’ve put them in place enough times to know which ones matter most.`;
}

// ---------------------------------------------------------------------------
// Facts: everything the letter may say, in one object
// ---------------------------------------------------------------------------

const TYPE_LABEL: Record<PostType, string> = {
  homily_clip: "homily clip",
  value_video: "teaching video",
  activity: "photos from parish life",
  connection: "story post (people or parish history)",
  flyer: "flyer or announcement",
  filler: "filler (livestream, quote, or generic graphic)",
};

const CORE_FOUR_STANDARD =
  "Every week: one homily clip (gives people something for free, so they like the parish), one story post (about the pastor, the staff, or the parish, so people know you), one social proof post (photos or video of parish life, so people see others like them already go, so they trust you), and one flyer (the ask, which works because the other three came first).";

const DAY = 86_400_000;
const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "America/Los_Angeles" });
const shortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "America/Los_Angeles" });

// Approved results (Joe). `town` says where it happened (Joe, 2026-12-21:
// St. Patrick's, St. Monica and Ss. John and James are rural; St. Joseph is
// a small city), so the letter can pick one that looks like the reader's parish.
const PROOF_FOR: Record<string, { fits: string; town: string; text: string }> = {
  adsCost: { fits: "no ads, or small ads (cost per sign-up, not per person who shows up)", town: "any", text: proof.adsCost },
  stPatrick: { fits: "no ads, a ministry that needs people, young adults", town: "rural", text: proof.stPatrick },
  stMonica: {
    fits: "anything a pastor weighs; the strongest for a pastor reader",
    town: "rural",
    text: "Fr. Jared DeLeo, pastor of St. Monica in Palatka, FL: “Joe’s work has been great. Easter Mass was the most packed it’s ever been.”",
  },
  stPatrickLeader: {
    fits: "no ads, a volunteer or leader role to fill",
    town: "rural",
    text: "St. Patrick’s found a young adult ministry leader within about a week from one ad, even with a Facebook page that had gone quiet.",
  },
  stJoseph: { fits: "no homily clips, slow growth, posts that don't give before they ask, too few posts", town: "small city", text: proof.stJoseph },
  stJosephForm: {
    fits: "flyers, sign-ups, or a website that make saying yes hard",
    town: "small city",
    text: "When St. Joseph in Los Banos simplified its sign-up form for the Corpus Christi procession, the share of people who finished it went from about 3% to 30% overnight.",
  },
  stJosephGiving: { fits: "online recurring giving (the giving campaign step), or a website with no easy way to give", town: "small city", text: proof.stJosephGiving },
  ssJohnJames: {
    fits: "few followers, no Instagram, a quiet page",
    town: "rural",
    text: "Ss. John and James went from no Instagram and a Facebook page quiet for a year to over 100 local Instagram followers overnight from one follower ad.",
  },
  givingClients: {
    fits: "giving campaigns (pair with stJosephGiving only if there's room)",
    town: "any",
    text: "We run giving campaigns like this for the Diocese of Reno and St. Joseph in Los Banos.",
  },
};

// Joe's standards (2026-12-21). The letter compares the parish against
// these; every number here is one Joe stands behind.
function benchmarks() {
  return {
    fiveKeyAreas:
      "When a parish asks people to join a ministry, come to an event, volunteer, or give, five key areas of engagement decide how many say yes: valuable content posted consistently (homily clips and videos from the pastor, with stories and photos of parish life, 3 to 5 times a week), ads that put the ask in front of the right people, flyers people answer, online giving that covers the monthly bills, and a website that gets people to say yes.",
    whatMattersMost:
      "Ads for one key ministry, event, or volunteer role at a time, with a form inside Facebook or Instagram, are the surest way to get new people saying yes. Weekly homily clips raise how many say yes, because they give free spiritual guidance and people come to like the parish. Story posts and photos from parish events help people know and trust the parish. Follower count matters less than people think.",
    posting: "At least 3 posts a week; 4 or 5 is ideal. Facebook and Instagram show the same kind of post over and over to fewer people, so the mix matters too.",
    response:
      "A healthy parish page gets about 2 to 3 likes and comments per post for every 100 followers, on Facebook and Instagram alike. Homily clips, story posts, and group photos do the most; flyers do poorly.",
    growth: "A healthy parish Facebook page grows by about 1,000 followers a year, and Instagram by about 500.",
    ads: "Parishes we work with usually start at about $20 a day in ads, and each sign-up usually costs $2 to $3 (that's per person who signs up, not per person who shows up). The ads need fresh versions tested regularly, because the same people nearby see them often.",
    flyers:
      "A flyer that works looks like the parish, is easy to read on a phone, and has one simple next step, like a short form. AI-made graphics tend to look like ads, and people scroll right past them. Word documents and bulletin scans are hard to read on a phone.",
    giving:
      "We recommend online recurring giving cover all of the parish's monthly expenses, apart from the Sunday offertory. Fewer people carry cash, and monthly gifts set up online come in every month. A proper giving page has a short video about the parish, a thank-you page, and a giving form right on the page.",
    website:
      "Most people who hear about something at the parish, from an ad, a flyer, or a friend, check the website on their phone before they say yes. A website that works fits a phone screen, has a Give button on the homepage, gives people one easy way to sign up for what's coming up, and is kept up to date.",
  };
}

export type LetterProblem = { id: string; title: string; whatWeSaw: string[]; firstStep: string };
export type LetterFacts = ReturnType<typeof buildLetterFacts>;

export function buildLetterFacts(
  doc: ScorecardDoc,
  a: ScorecardAnswers,
  profile: ParishProfile | null,
  lead: { role: string; takenBy?: string },
  now = new Date(),
) {
  const isPastor = lead.role === "Pastor";
  const confirmed = !!profile && (!!profile.facebook || !!profile.instagram);
  // We looked at their homepage ourselves (the website piece). Comes from the
  // answers, so it matches the score they saw.
  const siteChecked = !!a.site;
  const lookedUp = confirmed || siteChecked;
  const nowMs = now.getTime();

  const quiz = {
    weekendMassAttendance: a.attendance,
    facebookFollowers: a.fbFollowers,
    instagramFollowers: a.igFollowers,
    typicalLikesAndCommentsPerPost: choiceLabel("engagement", a.engagement),
    followerGrowthOverLastYear: choiceLabel("growth", a.growth),
    paidAdsInLast6Months: choiceLabel("ads", a.ads),
    howOftenTheyPost: choiceLabel("frequency", a.frequency),
    homilyClips: choiceLabel("homilyClips", a.homilyClips),
    whatTheyMostlyPost: choiceLabel("mainContent", a.mainContent),
    whoAnswersWhenTheParishAsks: choiceLabel("signups", a.signups),
    howPeopleSignUp: choiceLabel("signupHow", a.signupHow),
    howFlyersAreMade: choiceLabel("flyerMaker", a.flyerMaker),
    shareOfMonthlyExpensesOnlineRecurringGivingCovers: choiceLabel("onlineGiving", a.onlineGiving),
  };

  // The problems the rules picked, in the order the letter must use (up to 3).
  const problems: LetterProblem[] = doc.problems.map((p) => ({
    id: p.id,
    title: p.title,
    whatWeSaw: p.saw,
    firstStep: p.firstStep,
  }));

  let pages: Record<string, unknown> | null = null;
  const observations: string[] = [];
  let evidence: LetterEvidence | undefined;
  let engagement: (NonNullable<ReturnType<typeof facebookEngagement>> & { provesProblem: string | null }) | null = null;
  let coreFour: Record<string, unknown> = {
    standard: CORE_FOUR_STANDARD,
    theirPosts: "from their answers only (see quizAnswers.whatTheyMostlyPost, homilyClips, howOftenTheyPost)",
  };
  let feedCounts: { lastN: number; flyers: number } | null = null;
  let clipsStale = false;
  let flyerLooks: { date: string; looks: string; why: string }[] = [];
  // Praise only what clears Joe's bar (no "7 likes was your best post").
  const realStrengths: string[] = [];
  // (The pieces already in place show in the checklist, so they aren't repeated here.)

  if (profile && confirmed) {
    const feed = mainFeed(profile, nowMs);
    const stats = profileStats(profile, nowMs);
    const sorted = [...feed.all].sort((x, y) => Date.parse(y.date) - Date.parse(x.date));
    const last9 = sorted.slice(0, 9);
    const since = (p: ProfilePost) => Math.round((nowMs - Date.parse(p.date)) / DAY);
    const in30 = (t: PostType) => sorted.filter((p) => p.type === t && since(p) <= 30).length;
    const n9 = (...t: PostType[]) => last9.filter((p) => p.type && t.includes(p.type)).length;
    feedCounts = last9.length >= 4 ? { lastN: last9.length, flyers: n9("flyer") } : { lastN: 0, flyers: 0 };
    // "Page of ads" comes from their answer; when their own posts aren't
    // mostly flyers, say what the posts actually show.
    const nurture = problems.find((p) => p.id === "nurture");
    if (nurture && /asks more than it gives/.test(nurture.title) && feedCounts.lastN >= 4 && feedCounts.flyers * 2 <= feedCounts.lastN)
      nurture.title = "The posts aren’t building enough goodwill yet";

    pages = {
      website: profile.pages.website?.url ?? null,
      facebook: profile.facebook ? { followers: profile.facebook.followers } : "not found",
      instagram: profile.instagram ? { followers: profile.instagram.followers } : "not found",
      feedWeLookedAt: feed.platform,
      postsInLast28Days: stats.postsLast28Days,
      recentPosts: last9.map((p) => ({
        date: longDate(p.date),
        daysAgo: since(p),
        type: p.type ? TYPE_LABEL[p.type] : "unknown",
        topic: p.caption.replace(/\s+/g, " ").slice(0, 160),
        likesAndComments: p.likes + p.comments,
        ...(p.type === "flyer" && p.hasClearNextStep !== null ? { flyerHasClearNextStep: p.hasClearNextStep } : {}),
      })),
    };

    // The core four against their last 9 posts.
    if (last9.length >= 4) {
      const n = (...t: PostType[]) => last9.filter((p) => p.type && t.includes(p.type)).length;
      const oldest = last9[last9.length - 1];
      coreFour = {
        standard: CORE_FOUR_STANDARD,
        theirPosts: {
          lastPostsCounted: last9.length,
          backTo: longDate(oldest.date),
          weeksCovered: Math.max(1, Math.round(since(oldest) / 7)),
          homilyClipsOrTeachingVideos: n("homily_clip", "value_video"),
          storyPosts: n("connection"),
          socialProofPosts: n("activity"),
          flyers: n("flyer"),
          other: last9.length - n("homily_clip", "value_video", "connection", "activity", "flyer"),
        },
      };
    }

    // Rulebook checks we can see on their pages (evidence for the problems).
    const flyers9 = last9.filter((p) => p.type === "flyer").length;
    const looksLabel = {
      well_made: "well made",
      ai_look: "has the look of an AI-made graphic",
      poorly_made: "hard to read or poorly laid out",
    } as const;
    flyerLooks = judgedFlyers(profile, nowMs).map((p) => ({ date: longDate(p.date), looks: looksLabel[p.flyerLook.looks], why: p.flyerLook.why }));
    if (last9.length >= 4) observations.push(`Of the last ${last9.length} posts, ${flyers9} were flyers or announcements.`);
    const giving = stats.lastGivingVideo;
    clipsStale = sorted.length >= 6 && (!giving || nowMs - Date.parse(giving) > 21 * DAY);
    const givingDays = giving ? Math.round((nowMs - Date.parse(giving)) / DAY) : null;
    if (giving && givingDays !== null && givingDays > 21) {
      observations.push(`The most recent homily clip or teaching video we found was on ${longDate(giving)}.`);
      if (a.homilyClips === "regularly")
        observations.push("They told us homily clips go up every week, but none have been posted in the last 3 weeks. Mention this gently, if at all.");
    } else if (!giving && sorted.length >= 6) {
      observations.push(`None of the last ${sorted.length} posts (back to ${longDate(sorted[sorted.length - 1].date)}) were homily clips or teaching videos.`);
    } else if (giving && givingDays !== null && givingDays <= 21) {
      observations.push(`They posted a homily clip or teaching video on ${longDate(giving)}. That's good.`);
    }
    if (sorted.length >= 6 && since(sorted[sorted.length - 1]) >= 30) {
      if (in30("activity") === 0) observations.push("No photos from parish life in the last 30 days.");
      if (in30("connection") === 0) observations.push("No story posts about the pastor, staff, or parish in the last 30 days.");
    }
    const top = Object.entries(stats.counts).sort((x, y) => y[1] - x[1])[0];
    if (top && top[0] === "filler" && top[1] > 0)
      observations.push("Filler (livestreams, quotes, generic graphics) is the most common kind of post.");
    // Counted over the same last 9 posts as the core four, so the letter
    // can't say "0 flyers" and "2 flyers without a next step" side by side.
    const noCta = last9.filter((p) => p.type === "flyer" && p.hasClearNextStep === false).length;
    if (noCta > 0)
      observations.push(
        `${noCta} of the last ${last9.length} posts ${noCta === 1 ? "is a flyer that doesn't" : "are flyers that don't"} tell people exactly how to respond (no link, sign-up, or number).`,
      );

    // Facebook engagement rate: proof for the nurture or posting problem.
    // When neither is in the letter and few people respond, it becomes a
    // problem itself (right after outreach).
    const eng = facebookEngagement(profile);
    if (eng) {
      const weak = eng.band === "low" || eng.band === "underperforming";
      const host = problems.find((p) => p.id === "nurture" || p.id === "frequency");
      engagement = { ...eng, provesProblem: weak && host ? host.id : null };
      if (weak && !host) {
        // Where the posts problem would sit: after ads, giving, and the website.
        const at = problems.filter((p) => p.id === "ads" || p.id === "giving" || p.id === "website").length;
        problems.splice(at, 0, {
          id: "quietFeed",
          title: `Few of the people following the ${eng.platform === "facebook" ? "Facebook page" : "Instagram account"} respond to what’s posted`,
          whatWeSaw: [eng.plainLine],
          firstStep: "Post the core four every week, and make the homily clip the strongest post of the week.",
        });
        engagement.provesProblem = "quietFeed";
      }
      if (!weak) realStrengths.push(`Their followers respond at a healthy rate: ${eng.plainLine}`);
    }
    // Their best post, only when it beat a healthy post for the page (2 per 100 followers).
    const best = [...sorted].sort((x, y) => y.likes + y.comments - (x.likes + x.comments))[0];
    const bestFollowers = best ? profile[best.platform]?.followers : undefined;
    if (best && bestFollowers && best.likes + best.comments >= bestFollowers * 0.02)
      realStrengths.push(
        `Their best recent post did well: ${best.type ? TYPE_LABEL[best.type] : "a post"} on ${longDate(best.date)} with ${best.likes + best.comments} likes and comments ("${best.caption.replace(/\s+/g, " ").slice(0, 80)}").`,
      );

    // Ad Library rule: only mention it when it agrees with the quiz.
    const quizNoAds = a.ads === "none" || a.ads === "boosted";
    const adsAgree = quizNoAds && profile.facebook?.runningAds === false;
    if (adsAgree) observations.push("We checked Meta's Ad Library and didn't find any ads running for the parish.");

    evidence = {
      posts: last9.map((p) => ({
        d: shortDate(p.date),
        p: p.platform === "facebook" ? "fb" : "ig",
        t: p.type,
        r: p.likes + p.comments,
        v: p.isVideo,
      })),
      web: profile.pages.website?.url ? profile.pages.website.url.replace(/^https?:\/\//, "").replace(/\/$/, "") : null,
      fb: profile.facebook ? profile.facebook.followers : false,
      ig: profile.instagram ? profile.instagram.followers : false,
      ads: adsAgree ? "none" : null,
    };
  }

  const top3 = problems.slice(0, 3);
  const start = whereToStart(a, top3);
  const churchDates = upcomingChurchDates(now);
  const areas = buildAreas(doc, clipsStale);
  const pop = doc.report.population;
  const holiday = holidayVisitors(now);

  return {
    facts: {
      // Where each area stands is decided and printed by code. An
      // "unchecked" website is written by code too, so it's left out here.
      fiveKeyAreas: areas
        .filter((x) => x.standing !== "unchecked")
        .map((x) => ({
          area: x.id,
          title: x.title,
          standing: areaStandingLabel(x.standing),
          whatWeSaw: x.whatWeSaw,
          whatHealthyLooksLike: AREA_STANDARD[x.id],
          nextMove: x.nextMove,
        })),
      // Our own look at the flyers on their pages. null when we saw none.
      flyersWeLookedAt: flyerLooks.length
        ? { count: flyerLooks.length, wellMade: flyerLooks.filter((f) => f.looks === "well made").length, mostLookWeak: flyersLookWeak(a), flyers: flyerLooks }
        : null,
      theGap: top3[0] ?? null,
      otherGaps: top3.slice(1),
      joesBenchmarks: benchmarks(),
      townSize: pop === null ? "unknown" : pop < 50_000 ? "small town or rural" : pop < 250_000 ? "small or mid-size city" : "big city",
      holidayVisitors: holiday
        ? {
            ...holiday,
            idea: /giving/i.test(start.step)
              ? `${holiday.holiday} brings back people who come once or twice a year, and many would gladly support the parish if giving were easy. A simple giving page with a short video gives them a way to stay connected all year.`
              : `${holiday.holiday} brings back people who come once or twice a year. The weeks after are a good time to invite them to one easy next thing: a ministry, an event, or a volunteer role.`,
          }
        : null,
      realStrengths,
      reader: {
        role: lead.role,
        isPastor,
        refersToPastorAs: isPastor ? "you" : "your pastor (the reader is parish staff, not the pastor)",
        // Set when a staff member took it and the letter goes to the pastor.
        takenBy: lead.takenBy ?? null,
      },
      parish: doc.parish === "Your parish" ? null : doc.parish,
      city: `${a.city}, ${a.state}`,
      cityPopulation: pop === null ? null : pop.toLocaleString("en-US"),
      whereToStart: { step: start.step, why: start.why },
      pageEngagement: engagement,
      coreFour,
      quizAnswers: quiz,
      // Our own check of their homepage. null when we couldn't check it:
      // then never mention their website at all.
      theirWebsite: a.site
        ? {
            site: a.site.url.replace(/^https?:\/\//, ""),
            whatWeSaw: siteLines(a.site),
          }
        : null,
      weLookedUpTheirPages: lookedUp,
      pagesWeLookedAt: lookedUp
        ? [
            ...(siteChecked ? ["website"] : []),
            ...(confirmed && profile?.facebook ? ["Facebook page"] : []),
            ...(confirmed && profile?.instagram ? ["Instagram"] : []),
          ]
        : [],
      weReadTheirRecentPosts: confirmed,
      pages,
      observationsFromTheirPages: observations,
      upcomingChurchDates: churchDates.map((c) => `${c.name}: ${c.date} (${c.daysAway} days away)`),
      approvedProof: PROOF_FOR,
    },
    problems: top3,
    start,
    evidence,
    areas,
  };
}

// ---------------------------------------------------------------------------
// Prompt
// ---------------------------------------------------------------------------

const SYSTEM = `You write most of a short personal letter from Joe Jarrell, founder of Parish Media Company, to a Catholic parish that just took the Parish Invitation Scorecard, which measures how well a parish gets people to say yes: to ministries, volunteering, events, and giving. Joe helps parishes with steady posts and homily clips, good-looking flyers, Facebook/Instagram ads for key ministries, events, and volunteer roles, giving campaigns, and parish websites.

The reader is the pastor (when reader.takenBy is set, a staff member took it for him). He's busy, not technical, careful with parish money, and moved by honesty, real numbers, and other priests' experience, not marketing. When he finishes, he should think: these people know exactly what works, they see my parish clearly, and a call is worth 30 minutes. The letter must read like Joe sat down and wrote it to THIS parish: use their own numbers, posts, dates, town, and answers, and hold them up against Joe's benchmarks.

THE STORY EVERY LETTER TELLS (Joe's)
There are 5 key areas to engagement. The parish has some of them going, but not the full picture yet, and that's not anyone's fault. Nobody hands a parish this. The reader should finish each area thinking "they actually looked, they're fair, and now I know what to do."

HOW THE LETTER IS LAID OUT (code assembles it; you write only the pieces marked YOU)
1. Greeting and the score line. Code.
2. YOU "intro": 2 or 3 sentences.
3. "${AREAS_HEADING}": five numbered areas. Code prints each area's title and where it stands ("Working well", "Getting there", or "Not in place yet"). YOU write the feedback under each: "content", "ads", "flyers", "giving", "website".
4. "Where I'd start": YOU "next_step".
5. YOU "proof".
6. A booking invitation, a fixed closing, and a sign-off. Code. The closing talks about doing it yourself vs. having help.
Don't write a greeting, a sign-off, a closing, a call to book, or a P.S.

WHAT YOU WRITE
- "intro" (2 or 3 sentences). Sentence 1: thanks for taking the Parish Invitation Scorecard; or, if reader.takenBy is set, that takenBy took it for the parish and asked us to send him what we found, by name. Sentence 2, what we did: if weLookedUpTheirPages is true, we went through the answers and also looked up the parish's own pages (name exactly the ones in pagesWeLookedAt), and their recent posts only if weReadTheirRecentPosts is true; if false, only that we went through the answers (never imply we saw their pages or posts, don't use "look", "saw", "found", "checked", or "noticed" anywhere in the letter; credit facts to their answers instead; and never say we went only by their answers). Sentence 3 leads into the areas, e.g. "Getting people to say yes comes down to five key areas, and here's where St. Clare is in each one." Plain words: "looked up", "went through"; never "scraped", "analyzed", "audited", "data".
- "content", "ads", "flyers", "giving", "website": the feedback on that area. 3 or 4 sentences, 40 to 65 words each. Cover, in whatever order reads naturally: something they're doing right IF whatWeSaw really shows it (never invent or stretch praise; skip it when there's nothing), what's missing and why it matters for how many people say yes (THE PLAIN WHY), and what to do next (nextMove, made specific to this parish). Use their own numbers, posts, and answers. Your tone must match where the area stands. For an area that's "Working well", say what's good about it and how to keep it going or build on it; don't invent a problem. Don't write the title or the standing; they're printed right above. At most two numbers per area, and only ones that help make the point: feedback, not a readout. Don't make claims about who lives nearby beyond the population.
  - "content" is about VALUABLE content, which means homily clips or videos from the pastor. That's the key to this area, so make it the main point: open with where they are on it and why it matters (free spiritual guidance is what makes people like the parish and say yes later). Then, briefly, how often they post or the mix. A homily clip that did well is worth pointing out.
  - "flyers": flyers usually go in the bulletin and on social media, so mention both. When flyersWeLookedAt is set, say plainly how many we looked at and how many of them would be easy to scroll past (count minus wellMade), then one specific, kind detail from "why" (and its date), and say it's the ones on their page, since we haven't seen the bulletin. Poorly made or AI-looking flyers get little response. If a flyer has the look of an AI-made graphic but they didn't tell us they use AI tools, never claim it was made with AI; say it can come across like an ad. If all or most are well made, just say they look good (never "0 would be easy to scroll past"). When flyersWeLookedAt is null, go by their answers and don't imply we saw any.
  - "website": exactly what we saw on their homepage (theirWebsite.whatWeSaw). If theirWebsite is null, return "" and never mention their website in the intro, next_step, or proof.
- "next_step": "Where I'd start": the ONE first step and why it comes first. The step is already decided: whereToStart.step. Write that step, never a different one. 2 to 4 sentences, under 75 words. Unless it's a website step, say it happens on Facebook and Instagram (both words). Don't open with "Where I'd start"; that's the heading. The area above already explained the problem, so don't repeat it: say why this one comes before the others for THIS parish and what it looks like when it's working. For an ads step, say parishes we work with usually start at about $20 a day (joesBenchmarks.ads). If holidayVisitors is set, you may tie the step to keeping those holiday visitors coming back afterward (holidayVisitors.idea), never a claim about their attendance. No selling and no mention of Parish Media Company doing it.
- "proof" (1 or 2 sentences): one approved result that fits the step and, where you can, the town size (approvedProof[].town vs townSize; a small town or rural parish gets a rural example). For a pastor reader, the stMonica quote is the strongest when it fits. Introduce it in Joe's voice, e.g. "We've seen this work in towns a lot like Acworth." Quote results accurately. It must name a real parish (the cost per sign-up alone isn't proof; you may add it to a named result).
- "cover_line": the single biggest thing holding the parish back (theGap), in under 15 plain words, lowercase start, no period. Example: "the parish's asks only reach the people who already follow the page". If theGap is null: "keeping what's working and building on it".

Total for everything you write: 300 to 430 words. Every sentence should tell them something. Don't repeat a point or a sentence pattern from one area to the next.

HOW MANY PEOPLE RESPOND (pageEngagement, when present)
- Use its plainLine numbers exactly (you may reword): a typical post's likes and comments, against what a healthy parish page that size usually sees (healthyForThisSize). Never say "engagement", "engagement rate", or a percentage.
- Follow its "meaning". The idea to get across when it's low: when few people respond to a post, Facebook and Instagram show it to fewer people, so most followers, parishioners included, never see it. Never call the page dead.

THE PLAIN "WHY" FOR EACH PROBLEM (Joe's ideas; use the idea, in your own words, never the label)
- No ads ("ads"): regular posts reach only some of the people who follow the page, mostly the ones who already say yes. An ad puts one clear ask (a ministry, an event, a volunteer role) in front of the right people in the parish and nearby, and a short form inside Facebook or Instagram lets them say yes in seconds. Cost is per sign-up, never per person who shows up.
- Valuable content ("nurture"): homily clips and videos from the pastor are what make posts valuable. Posts build the goodwill that makes people say yes when the parish asks. Homily clips give free spiritual guidance, so people come to like the parish, and they raise how many say yes. Stories about Father and the staff and photos from parish events help people know and trust the parish. A feed of mostly flyers is all asks, and the apps show the same kind of post to fewer people.
- Online recurring giving ("giving"): fewer people carry cash, so the offertory alone can't carry the parish. Monthly gifts set up online come in every month. We recommend it cover all of the parish's monthly expenses, apart from the Sunday offertory. Never ask about or guess dollar amounts.
- Flyers and sign-ups ("flyers"): people see them in the bulletin and on social media, and decide in a second or two whether to stop. A flyer that works looks like the parish, is easy to read on a phone, and has one simple next step. If they're made with AI tools, say kindly that AI-made graphics tend to look like ads and people scroll right past them (never "slop", never blame whoever makes them). If signing up means calling the office or a paper sheet, many people who meant to say yes never get around to it.
- Too few posts ("frequency"): 3 to 5 posts a week keeps the parish on people's minds; one or two isn't enough.
- The website ("website"): most people who hear about something at the parish check the website on their phone before they say yes. If giving or signing up takes more than a tap or two, many stop there. Say exactly what we saw on their homepage (theirWebsite.whatWeSaw), kindly: something missing, never "your website is bad" or "outdated". If theirWebsite is null, never mention their website.
- Few followers responding ("quietFeed"): see HOW MANY PEOPLE RESPOND.

VOICE (Joe's own emails)
- Short, warm, plain, practical. Sentences of 10 to 20 words, the way he'd talk on a call. Contractions everywhere.
- "I" for recommendations ("I'd recommend", "My guess is"), "we" for what Parish Media Company saw or does.
- Honest and direct, but kind. Never criticize their staff, volunteers, or current vendor.
- Low pressure. No urgency or scarcity. No selling.
- Faith language light and natural; no preaching.
- If reader.takenBy is set, the quiz answers are takenBy's: credit them by name ("Maria mentioned…") or state them plainly, never "you said".
- Explain any platform term in one clause the first time.

SOUND LIKE JOE, NOT AI (this matters a lot)
- Casual, warm, a little informal: Joe typing a thoughtful email to a priest he respects.
- Mix sentence lengths. Fine to start with "And" or "But", or use asides like "Honestly," "To be fair," "My guess is."
- Ordinary words: "people" not "audience", "posts" not "content", "the page" not "the platform".
- Avoid AI tells: "not just X, but Y", "it's not X, it's Y", "that tells me", "what follows", "honest picture", "real life", "strong base", "the good news is", "here's the thing", "in today's world", "at the end of the day"; groups of three adjectives; summing up what you just said.
- Never use: navigate, foster, resonate, meaningful, intentional, seamless, impactful, tapestry, truly, deeply, vibrant, thrive.

EMPHASIS
- Bold (**like this**) at most once, in next_step only: the core of the step, under 12 words.
- Italics (*like this*) up to 2 times, for a post's topic or a short quote of their own words.
- Nothing else: no headings, underlines, or lists.

HARD RULES
- Never state or guess the parish's goals, hopes, plans, or worries. Talk about goals in general terms ("more people saying yes when the parish asks").
- Never mention Plan Your Visit, newcomer follow-up calls, or phone follow-up; that's not what this letter is about.
- Facts: use only what is in the JSON. Every number you write must appear in it exactly. Numbers above ten as digits, with commas from 1,000 up. Never invent, round, combine, or estimate numbers, and never project results ("you'd get 50 families").
- Compare the parish only to joesBenchmarks ("a healthy parish page that size usually sees…"), never to other parishes ("better than most", "most parishes", "the average parish"). Outside results only from approvedProof, at most two in the whole letter.
- Never mention the score, points, grades, the quiz itself, "the report", or AI.
- Ad Library: mention it only if an observation says we checked it.
- Refer to posts by date and what they were about; never quote more than 6 words of a caption.
- Never mention videos, tutorials, or resources for them to watch.
- No headings, bullet points, lists, emoji, or em dashes. At most one exclamation point.
- Never use these words: leverage, optimize, engagement, funnel, algorithm, content strategy, brand, synergy, game-changer, unlock, elevate, journey, landscape, robust, crucial, delve.`;

const AI_FIELDS = ["intro", ...AREA_IDS, "next_step", "proof", "cover_line"] as const;
type AiOut = Record<(typeof AI_FIELDS)[number], string>;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: Object.fromEntries(AI_FIELDS.map((k) => [k, { type: "string" }])),
  required: [...AI_FIELDS],
};

export const LETTER_MODEL = "gpt-5.5";

// ---------------------------------------------------------------------------
// Checks
// ---------------------------------------------------------------------------

const NUMBER_WORDS: Record<string, string> = {
  two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9", ten: "10", eleven: "11", twelve: "12",
};
// Digits, plus "two" through "twelve" ("one" is too common to check).
const numbersIn = (s: string) => [
  ...(s.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, "").replace(/\.0+$/, "")),
  ...(s.toLowerCase().match(/\b(two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/g) ?? []).map((w) => NUMBER_WORDS[w]),
];
// Small numbers the fixed advice itself uses ("two choices", "3 to 4 posts a week", "30 to 60 seconds", "90 days").
const ALWAYS_ALLOWED = ["1", "2", "3", "4", "30", "60", "90"];

const BANNED_WORDS =
  /\b(leverage|optimi[sz]e|engagement|funnel|algorithm|content strategy|brand|synergy|game.?changer|unlock|elevate|journey|landscape|robust|crucial|delve|dear)\b/i;
const LOOKUP_CLAIMS = /\b(look(ed)? (up|at|through)|we (checked|saw|found|noticed|pulled)|ad library|your (feed|page|posts|website|instagram|facebook) (shows|has))\b/i;

// Sentences, not splitting after "St." / "Fr." and the like.
const sentences = (s: string) =>
  s
    .split(/(?<=[.!?])(?<!\b(?:St|Sts|Ss|Fr|Mt|Msgr|Dr|Mr|Mrs|Ms|Rev|Sr|Br|Jr)\.)\s+(?=[A-Z“"])/)
    .filter((x) => x.trim()).length;
const wordCount = (s: string) => s.split(/\s+/).filter(Boolean).length;

export function checkLetter(out: AiOut, facts: LetterFacts["facts"]): string[] {
  const problems: string[] = [];
  const areas = AREA_IDS.filter((id) => id !== "website" || facts.theirWebsite);
  const areaTexts = areas.map((id) => out[id]);
  const prose = [out.intro, ...areaTexts, out.next_step, out.proof].filter((x) => x.trim());
  const text = [...prose, out.cover_line].join("\n");
  const words = wordCount(prose.join(" "));

  for (const id of areas) {
    const [n, w] = [sentences(out[id]), wordCount(out[id])];
    if (n < 2 || n > 5 || w < 28 || w > 75) problems.push(`"${id}" must be 3 or 4 sentences, 40 to 65 words (you wrote ${n} sentences, ${w} words).`);
    if (/^(working well|getting there|not in place yet)\b/i.test(out[id].trim()))
      problems.push(`Don't start "${id}" with where it stands; that's already printed above it.`);
  }
  if (!facts.theirWebsite && out.website.trim()) problems.push('We didn\'t check their website, so "website" must be "".');
  if (!/\bhomil(y|ies)\b|\bvideos? from (you|your pastor|father|fr\.)/i.test(out.content))
    problems.push('"content" must say where they are on homily clips or videos from the pastor; that\'s the key to this area.');
  else if (!/homil|video/i.test(out.content.slice(0, 220)))
    problems.push('"content" must open with homily clips or videos from the pastor (the main point), before how often they post or how many people respond.');
  if (!/\bbulletins?\b/i.test(out.flyers) || !/\b(social media|facebook|instagram)\b/i.test(out.flyers))
    problems.push('"flyers" must mention both the bulletin and social media, where flyers usually go.');
  if (!facts.flyersWeLookedAt && LOOKUP_CLAIMS.test(out.flyers)) problems.push('We didn\'t see any of their flyers, so "flyers" must go by their answers.');
  if (/\bAI\b/.test(text) && !/AI tools/.test(facts.quizAnswers.howFlyersAreMade))
    problems.push("They didn't tell us they use AI tools, so don't say their flyers are made with AI. Say it can come across like an ad.");
  if (!out.proof.trim() || sentences(out.proof) > 3 || wordCount(out.proof) > 75)
    problems.push('"proof" must be 1 or 2 sentences with one approved result.');
  if (!/\b(St|Ss)\. |Diocese of Reno/.test(out.proof)) problems.push('"proof" must name the parish the result comes from.');
  if (/^\W*where I['’]d start/i.test(out.next_step)) problems.push('Don\'t open next_step with "Where I\'d start"; that\'s already the heading.');
  if (words < 220 || words > 480) problems.push(`Everything you write together should be 300 to 430 words (you wrote ${words}).`);
  if (sentences(out.intro) > 3) problems.push(`The intro must be 2 or 3 sentences (you wrote ${sentences(out.intro)}).`);
  if (sentences(out.next_step) > 5 || wordCount(out.next_step) > 90)
    problems.push("next_step must be one step in 2 to 4 sentences, under 75 words.");
  const websiteStep = /\bwebsite\b/i.test(facts.whereToStart.step);
  if (websiteStep ? !/\bwebsite|homepage\b/i.test(out.next_step) : !/\b(facebook|instagram|social media)\b/i.test(out.next_step))
    problems.push(
      websiteStep
        ? "next_step must be about the website's homepage (whereToStart.step)."
        : "next_step must say the step happens on Facebook and Instagram (whereToStart.step).",
    );
  if (!facts.theirWebsite && /\b(your|the parish['’]s|the) (web ?site|homepage)\b/i.test([out.intro, out.content, out.next_step, out.proof].join(" ")))
    problems.push("We didn't check their website, so don't mention it.");
  if (/\b(video|tutorial|house of studies)s?\b.*\b(watch|link)\b|\bwatch (video|tutorial)s?\b/i.test(text))
    problems.push("Don't point them to videos, tutorials, or resources.");
  if (/plug.?and.?play/i.test(text)) problems.push('Don\'t say "plug-and-play".');
  if (/\blookeded\b/i.test(text)) problems.push('Typo: "lookeded".');
  if (/plan (your|a) visit|follow.?up call/i.test(text)) problems.push("Don't mention Plan Your Visit or follow-up calls.");
  if (/\bslop\b/i.test(text)) problems.push('Never say "slop".');

  // Percentages only where an approved proof point uses them (e.g. "3% to 30%").
  const proofPct = new Set(JSON.stringify(facts.approvedProof).match(/\d+(?:\.\d+)?%/g) ?? []);
  const pct = (prose.join(" ").match(/\d+(?:\.\d+)?\s?%/g) ?? []).map((x) => x.replace(/\s/g, ""));
  if (pct.some((x) => !proofPct.has(x)) || /\bper ?cent\b/i.test(prose.join(" ")))
    problems.push("Don't use percentages; say it in people (e.g. 13 likes and comments where a healthy page that size sees about 60 to 90).");
  if (/whole story|likes (alone|by themselves)/i.test(text)) problems.push("Skip vague lines like 'likes don't tell the whole story'. Say plainly that the apps show low-response posts to fewer people, so most followers never see them.");
  if (/\bdead\b/i.test(text)) problems.push('Never call the page "dead".');
  const goal = text.match(/\byour (goals?|hopes?|aims?|priorit(?:y|ies)|dreams?)\b|\b(?:you['’]re|you are) (?:hoping|trying|wanting|looking) to\b/i);
  if (goal) problems.push(`"${goal[0]}": don't state the parish's goals or hopes; they didn't tell us. Speak about goals in general terms.`);
  if (/\b(scrap(e|ed|ing)|analy[sz]\w*|audit\w*|data)\b/i.test(text)) problems.push('Say "looked up" or "went through", never scraped, analyzed, audited, or data.');
  if (!out.cover_line.trim()) problems.push("cover_line is required.");

  const allowed = new Set([...ALWAYS_ALLOWED, ...numbersIn(JSON.stringify(facts))]);
  const bad = [...new Set(numbersIn(text))].filter((n) => !allowed.has(n));
  if (bad.length) problems.push(`These numbers aren't in the facts: ${bad.join(", ")}. Use only numbers from the JSON.`);

  const banned = text.match(BANNED_WORDS);
  if (banned) problems.push(`Don't use the word "${banned[0]}".`);
  if (/—|–\s/.test(text)) problems.push("No em dashes.");
  if ((text.match(/!/g) ?? []).length > 1) problems.push("At most one exclamation point.");
  if (/\p{Extended_Pictographic}/u.test(text)) problems.push("No emoji.");
  if (/^\s*([-*•#]|\d+[.)])\s/m.test(prose.join("\n"))) problems.push("No bullets or headings.");
  if (/\*\*/.test([out.intro, ...areaTexts, out.proof, out.cover_line].join(" ")))
    problems.push("Bold only in next_step.");
  if (/\*/.test(out.cover_line)) problems.push("No bold or italics in cover_line.");
  const marked = prose.join("\n");
  const bolds = marked.match(/\*\*[^*]+\*\*/g) ?? [];
  const italics = marked.replace(/\*\*[^*]+\*\*/g, "").match(/\*[^*]+\*/g) ?? [];
  if (bolds.length > 1 || bolds.some((b) => b.split(/\s+/).length > 12)) problems.push("Bold at most one short phrase (under 12 words), in next_step.");
  if (italics.length > 2) problems.push("Italics at most 2 times.");
  if ((marked.replace(/\*\*[^*]+\*\*/g, "").replace(/\*[^*]+\*/g, "").match(/\*/g) ?? []).length) problems.push("Unmatched * marks.");
  const tell = text.match(
    /\b(not just|isn['’]t just|that tells me|what follows|honest picture|real life|strong base|the good news is|here['’]s the thing|in today['’]s world|at the end of the day|navigate|foster|resonate|meaningful|intentional|seamless|impactful|tapestry|truly|deeply|vibrant|thrive)\b/i,
  );
  if (tell) problems.push(`"${tell[0]}" sounds like AI. Say it the way Joe would.`);
  if (/\b(better than most|(many|most|other) (parishes|pastors)|the average parish)\b/i.test(text))
    problems.push("Don't compare the parish to other parishes.");
  if (/\b(score|scored|out of 100|scorecard results|the report)\b/i.test(prose.join(" ")))
    problems.push("Don't mention the score or the report.");
  if (/\b(grades?|graded|report card)\b|\b(an?|the) [ABCDF] (grade|on|in|for)\b/i.test(prose.join(" ")))
    problems.push("Don't mention grades; they're printed for you.");
  if (/\b(hi|hello) (father|fr\.)|god bless|book a (free )?(call|time|assessment|review)/i.test(prose.join(" ")))
    problems.push("Don't write a greeting, sign-off, or booking invitation; those are added for you.");
  if (/\b(only|just) (from|on|by) (what you|your answers)|\b(anything|nothing) outside|\bbased on what you (told|shared)[^.]*, not\b/i.test(text))
    problems.push("Don't say you went only by their answers or didn't look elsewhere. Just say you read through their answers.");
  if (!facts.weLookedUpTheirPages && LOOKUP_CLAIMS.test(text))
    problems.push("We did not look up their pages. Don't say or imply that we looked at their pages, posts, website, or the Ad Library.");
  return problems;
}

// ---------------------------------------------------------------------------
// Writing
// ---------------------------------------------------------------------------

async function callOpenAI(messages: { role: string; content: string }[], key: string) {
  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: LETTER_MODEL,
      reasoning_effort: "low",
      messages,
      response_format: { type: "json_schema", json_schema: { name: "scorecard_letter", strict: true, schema: SCHEMA } },
    }),
    signal: AbortSignal.timeout(60_000),
  });
  if (!res.ok) throw new Error(`OpenAI ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const j = (await res.json()) as { choices: { message: { content: string } }[] };
  return JSON.parse(j.choices[0].message.content) as AiOut;
}

const tidyText = (s: string) => s.replace(/\s+/g, " ").replace(/'/g, "’").trim();

export async function writeScorecardLetter(
  doc: ScorecardDoc,
  a: ScorecardAnswers,
  profile: ParishProfile | null,
  lead: { role: string; takenBy?: string },
  key = process.env.OPENAI_API_KEY,
  now = new Date(),
  // Renders the letter and returns how many pages it takes (not counting the
  // "What we found" page). The letter must fit on 2.
  letterPages?: (l: ScorecardLetter) => Promise<number>,
): Promise<ScorecardLetter> {
  const { facts, problems, start, evidence, areas } = buildLetterFacts(doc, a, profile, lead, now);
  if (key) {
    const messages = [
      { role: "system", content: SYSTEM },
      {
        role: "user",
        content: `Facts for this parish (JSON):\n${JSON.stringify(facts, null, 1)}`,
      },
    ];
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const out = await callOpenAI(messages, key);
        let issues = checkLetter(out, facts);
        if (!issues.length) {
          const letter: ScorecardLetter = {
            v: 4,
            src: "ai",
            intro: tidyText(out.intro),
            areas: areas.map((x) => ({
              k: x.title,
              s: x.standing,
              t: x.standing === "unchecked" ? WEBSITE_UNCHECKED : tidyText(out[x.id]),
            })),
            next: tidyText(out.next_step),
            proof: tidyText(out.proof),
            cover: tidyText(out.cover_line).replace(/\.$/, ""),
            ev: evidence,
          };
          const pages = letterPages ? await letterPages(letter).catch(() => 2) : 2;
          if (pages <= 2) return letter;
          const words = wordCount([letter.intro, ...letter.areas.map((x) => x.t), letter.proof, letter.next].join(" "));
          issues = [
            `The letter runs onto a third page. Cut about 50 words, to about ${Math.max(260, words - 50)} (you wrote ${words}): shorten and drop anything repeated.`,
          ];
        }
        console.warn("Scorecard letter failed checks:", issues);
        messages.push(
          { role: "assistant", content: JSON.stringify(out) },
          { role: "user", content: `Please fix these and send the whole letter again:\n- ${issues.join("\n- ")}` },
        );
      } catch (err) {
        console.error("Scorecard letter writing failed:", err);
        break;
      }
    }
  }
  return templateLetter(doc, a, {
    lookedUp: facts.weLookedUpTheirPages,
    postsToo: facts.weReadTheirRecentPosts,
    takenBy: lead.takenBy,
    problems,
    start,
    evidence,
    areas,
  });
}

// ---------------------------------------------------------------------------
// Template letter (no API key, the AI failed, or an old report link)
// ---------------------------------------------------------------------------

const TEMPLATE_WHY: Record<AreaId, string> = {
  content: "Homily clips and videos from the pastor give people something for free, and that goodwill is what makes them say yes when the parish asks.",
  ads: "An ad puts one clear ask in front of the right people in the parish and nearby.",
  flyers: "Flyers usually go in the bulletin and on social media, and people decide in a second or two whether to stop.",
  giving: "Fewer people carry cash, and monthly gifts set up online come in every month.",
  website: "Most people check the website on their phone before they say yes.",
};
const TEMPLATE_KEEP: Record<AreaId, string> = {
  content: "Keep the weekly clip going, with stories and photos from parish life around it.",
  ads: "Keep testing fresh versions, because the same people nearby see them often.",
  flyers: "Keep them simple, with one easy way to sign up.",
  giving: "Keep inviting new parishioners to give monthly.",
  website: "Keep what’s coming up at the top so there’s always something to say yes to.",
};
const TEMPLATE_PROOF: Record<string, string> = {
  ads: `${proof.adsCost} ${proof.stPatrick}`,
  nurture: proof.stJoseph,
  giving: proof.stJosephGiving,
  flyers: PROOF_FOR.stJosephForm.text,
  frequency: proof.stJoseph,
  quietFeed: proof.stJoseph,
  website: proof.stJosephGiving,
};

export function templateLetter(
  doc: ScorecardDoc,
  a: ScorecardAnswers,
  opts: {
    lookedUp?: boolean;
    postsToo?: boolean; // we read their posts, not just their website
    // Staff member who took it for the pastor (the letter's reader).
    takenBy?: string;
    problems?: LetterProblem[];
    start?: StartStep;
    evidence?: LetterEvidence;
    areas?: AreaFacts[];
  } = {},
): ScorecardLetter {
  const problems: LetterProblem[] =
    opts.problems ?? doc.problems.map((p) => ({ id: p.id, title: p.title, whatWeSaw: p.saw, firstStep: p.firstStep }));
  const top = problems[0];
  const start = opts.start ?? whereToStart(a, problems);
  const parish = doc.parish === "Your parish" ? "the parish" : doc.parish;
  const areas = opts.areas ?? buildAreas(doc);
  const lead = `Getting people to say yes comes down to five key areas, and here’s where ${parish} is in each one.`;
  const did = opts.lookedUp
    ? opts.postsToo === false
      ? "I went through the answers, and we also looked at the parish’s website."
      : "I went through the answers, and we also looked up the parish’s pages and recent posts."
    : "I went through the answers.";
  return {
    v: 4,
    src: "template",
    intro: opts.takenBy
      ? `${opts.takenBy} took the Parish Invitation Scorecard for the parish and asked me to send you what we found. ${did} ${lead}`
      : `Thanks for taking the Parish Invitation Scorecard. ${did.replace("the answers", "your answers")} ${lead}`,
    areas: areas.map((x) => ({
      k: x.title,
      s: x.standing,
      t:
        x.standing === "unchecked"
          ? WEBSITE_UNCHECKED
          : [...x.whatWeSaw.slice(0, x.id === "content" || x.id === "flyers" ? 4 : 3), TEMPLATE_WHY[x.id], x.standing === "yes" ? TEMPLATE_KEEP[x.id] : x.nextMove].join(" "),
    })),
    proof: top
      ? top.id === "website" && a.site?.give
        ? PROOF_FOR.stJosephForm.text
        : (TEMPLATE_PROOF[top.id] ?? proof.adsCost)
      : proof.stJosephGiving,
    next: start.text,
    cover: top ? lowerFirst(top.title) : "keeping what’s working and building on it",
    ev: opts.evidence,
  };
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
