// The written scorecard report: a personal letter ("we") that opens with a
// diagnosis, then the 1–3 major problems in order of how much they hold the
// parish back, what's working, the scores, and the next step.
//
// Problem order (Joe, 2026-12-21, Parish Invitation Scorecard):
//   1. No ads for key ministries, events, and volunteer roles: the parish's
//      asks only reach the few people who see its regular posts.
//   2. Online recurring giving covers little of the monthly expenses (Joe
//      recommends it cover all of them, apart from the Sunday offertory).
//      Giving campaigns are "the move" (Joe), so it comes before posts.
//   3. A website that makes saying yes hard (2026-12-23): only from our own
//      check of their homepage, and only when 2 or more of the 4 checks
//      fail. Never raised when we couldn't check the site.
//   4. Posts that don't give before they ask: no weekly homily clip, or a
//      feed of mostly flyers. The fix is the core four each week.
//   5. Flyers that make saying yes hard: AI-made or Word/bulletin flyers, or
//      sign-ups only through the office or on paper.
//   6. Too few posts.
// A low engagement rate is proof for 3 or 5, not its own problem (see
// scorecardLetter.ts).
//
// Pure: used by the PDF route, the summary page, the quiz teaser, and the
// lead notification. Proof points and post types live in data/scorecard.ts.

import { proof } from "@/data/scorecard";
import {
  SCORECARD_BOOKING_URL,
  STANDING_LABEL,
  buildReport,
  choiceLabel,
  flyersLookWeak,
  invitationStatus,
  sitePassed,
  siteLines,
  type ScorecardAnswers,
  type ScorecardReport,
} from "@/lib/scorecard";

export type ReportProblem = {
  id: "ads" | "nurture" | "giving" | "website" | "flyers" | "frequency";
  title: string;
  saw: string[];
  why: string[];
  // Optional numbered steps ("what it looks like when it works").
  works?: { intro: string; steps: { label: string; text: string }[] };
  // Optional list of the four post types. `note` flags the one that makes
  // up most of their feed; `bad` when that's flyers.
  postTypes?: { label: string; text: string; note?: string; bad?: boolean }[];
  proof?: string;
  firstStep: string;
};

// The core four: what a parish should post every week (Joe, 2026-11-10).
export const CORE_FOUR = [
  { label: "A homily clip", text: "gives people something for free, so they like the parish." },
  { label: "A story post", text: "about the pastor, the staff, or the parish, so people know you." },
  { label: "A social proof post", text: "photos or video of parish life, so people see others like them already go." },
  { label: "A flyer", text: "the ask. It works because the other three came first." },
];

export type ScorecardDoc = {
  report: ScorecardReport;
  parish: string; // "St. Michael Parish", or "Your parish"
  location: string; // "Columbus, OH"
  preparedFor: string; // full name as typed, may be ""
  greeting: string; // "Father Smith"
  date: string; // "November 1, 2026"
  diagnosis: { lead: string; body: string };
  problemsIntro: string;
  problems: ReportProblem[];
  strengths: string[];
  nextStep: string;
};

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

function adsLine(a: ScorecardAnswers) {
  if (a.ads === "none") return "No paid ads in the last 6 months.";
  if (a.ads === "boosted") return "Only a boosted post or two in the last 6 months, with no ongoing ads.";
  return `You’re running ongoing ads (${choiceLabel("ads", a.ads).replace(/^Yes, ongoing, |^Yes, /, "")}).`;
}

export function signupsLine(a: Pick<ScorecardAnswers, "signups">) {
  return (
    {
      sameFew: "When the parish asks for volunteers or sign-ups, mostly the same few people answer.",
      someNew: "When the parish asks for volunteers or sign-ups, some new faces answer.",
      lotsNew: "When the parish asks for volunteers or sign-ups, lots of new faces answer.",
      unsure: "",
    }[a.signups] ?? ""
  );
}

export function signupHowLine(a: Pick<ScorecardAnswers, "signupHow">) {
  return (
    {
      office: "To sign up for something, people call or email the parish office.",
      paper: "To sign up for something, people use a paper or bulletin sign-up.",
      webForm: "People sign up with an online form on the parish website.",
      metaForm: "People sign up with a form right inside Facebook or Instagram.",
    }[a.signupHow] ?? ""
  );
}

export function flyerMakerLine(a: Pick<ScorecardAnswers, "flyerMaker">) {
  return (
    {
      designer: "A designer or a volunteer with design skills makes most of the flyers.",
      templates: "Staff make most of the flyers from templates like Canva.",
      ai: "Most of the flyers are made with AI tools like ChatGPT.",
      word: "Most of the flyers are Word documents or bulletin scans.",
      unsure: "",
    }[a.flyerMaker] ?? ""
  );
}

// What our own look at their flyers showed (only when most look weak).
export function flyersSeenLine(a: Pick<ScorecardAnswers, "flyersSeen">) {
  const f = a.flyersSeen;
  return f && flyersLookWeak(a)
    ? `We looked at ${f.seen} flyers from your recent posts, and ${f.weak} of them would be easy to scroll past.`
    : "";
}

export function givingLine(a: Pick<ScorecardAnswers, "onlineGiving">) {
  return (
    {
      none: "Online recurring giving covers almost none of the parish’s monthly expenses.",
      under25: "Online recurring giving covers less than a quarter of the parish’s monthly expenses.",
      half: "Online recurring giving covers about half of the parish’s monthly expenses.",
      most: "Online recurring giving covers most of the parish’s monthly expenses.",
      all: "Online recurring giving covers all of the parish’s monthly expenses.",
      unsure: "It isn’t clear yet how much of the monthly expenses online recurring giving covers.",
    }[a.onlineGiving] ?? ""
  );
}

function frequencyLine(a: ScorecardAnswers) {
  return (
    {
      rarely: "A few posts a month or less.",
      weekly: "About one post a week.",
      few: "2–3 posts a week.",
      daily: "Daily or almost daily posts.",
    }[a.frequency] ?? ""
  );
}

export function buildScorecardDoc(
  a: ScorecardAnswers,
  population: number | null,
  lead: { name?: string; organization?: string; role?: string; greeting?: string; date?: Date } = {},
): ScorecardDoc {
  const report = buildReport(a, population);
  const org = (lead.organization ?? "").trim();
  const parish = org || "Your parish";
  const parishMid = org || "your parish";
  const isPastor = lead.role === "Pastor";

  const { hasAds, lowGiving, fullGiving, weakFlyers, easySignup } = invitationStatus(a);

  // A feed that's mostly flyers is a page of ads: always a major problem.
  const mostlyFlyers = a.mainContent === "flyers";
  const infrequent = a.frequency === "rarely" || a.frequency === "weekly";
  const homilyGap = a.homilyClips !== "regularly";
  const nurtureGap = homilyGap || mostlyFlyers;
  const givingGap = lowGiving || a.onlineGiving === "unsure";
  const flyerGap = weakFlyers || !easySignup;
  const site = a.site;
  const websiteGap = !!site && sitePassed(site) <= 2;

  const problems: ReportProblem[] = [];

  // 1. Ads for key ministries, events, and volunteer roles
  if (!hasAds) {
    problems.push({
      id: "ads",
      title: "The parish’s asks only reach the people who already follow the page",
      saw: [adsLine(a), signupsLine(a)].filter(Boolean),
      why: [
        "Regular posts reach only a small share of the people who follow the page, and most of them are already the ones who say yes. An ad puts one clear ask (a ministry, an event, a volunteer role) in front of the right people in the parish and nearby, with a simple form right inside Facebook or Instagram, so saying yes takes seconds.",
      ],
      proof: `${proof.adsCost} ${proof.stPatrick}`,
      firstStep:
        "Run ads on Facebook and Instagram for one key ministry, event, or volunteer role, with a short sign-up form right inside the app. Parishes we work with usually start at about $20 a day.",
    });
  }

  // 2. Online recurring giving (Joe: it should cover all of the monthly
  //    expenses, apart from the Sunday offertory).
  if (givingGap) {
    problems.push({
      id: "giving",
      title:
        a.onlineGiving === "unsure"
          ? "No one is tracking how much online recurring giving covers"
          : "Online recurring giving covers little of the monthly bills",
      saw: [givingLine(a)],
      why: [
        "Fewer people carry cash, so the Sunday offertory can’t carry the parish alone. Monthly gifts set up online come in every month, whether or not someone makes it to Mass that Sunday. We recommend online recurring giving cover all of the parish’s monthly expenses, apart from the offertory.",
      ],
      proof: proof.stJosephGiving,
      firstStep:
        "Set up a proper giving page with a short video about the parish, a thank-you page, and a giving form right on the page, then invite parishioners to give monthly with a giving campaign on Facebook and Instagram.",
    });
  }

  // 3. The website (our own check of the homepage, never a quiz answer).
  if (site && websiteGap) {
    const missing = siteLines(site).filter((_, i) => ![site.mobile, site.give, site.signup, site.current][i]);
    problems.push({
      id: "website",
      title: !site.mobile
        ? "The website is hard to use on a phone"
        : !site.give && !site.signup
          ? "The website doesn’t make it easy to give or sign up"
          : "The website makes saying yes harder than it should",
      saw: missing,
      why: [
        "Most people who hear about something at the parish, from an ad, a flyer, or a friend, check the website on their phone before they say yes. If giving or signing up takes more than a tap or two, many of them stop there.",
      ],
      firstStep:
        "Make the homepage work on a phone, with a Give button at the top and one easy way to sign up for what’s coming up. We’ll build a free preview of a new parish website in 3 business days, so you can see the difference before deciding anything.",
    });
  }

  // 4. Nurture: the posts don't give before they ask (no weekly homily clip,
  //    or a feed that's mostly flyers). The fix is the core four each week.
  if (nurtureGap) {
    const noClips = a.homilyClips === "no";
    const saw = [
      noClips ? "The parish doesn’t post homily clips." : a.homilyClips === "occasionally" ? "Homily clips are posted only occasionally." : "You post a homily clip every week.",
    ];
    if (mostlyFlyers) saw.push("Most of what you post is graphics announcing events, Mass times, and parish updates.");
    if (a.growth === "flat") saw.push("Your follower count has been flat for a year.");
    if (a.growth === "shrinking") saw.push("Your follower count is shrinking.");
    problems.push({
      id: "nurture",
      title: mostlyFlyers
        ? "Your feed asks more than it gives"
        : noClips
          ? `${isPastor ? "You’re not" : "Your pastor isn’t"} on camera, and there are no homily clips`
          : "Homily clips aren’t a weekly habit yet",
      saw,
      why: [
        (mostlyFlyers
          ? "Every flyer is an ask: come to this, sign up for that, here are the Mass times. A feed made mostly of asks reads like a page of ads, and people learn to scroll right past it. "
          : "") +
          "Posts have one job: build enough goodwill that when the parish asks, people say yes. Homily clips give people something for free, stories about the pastor and staff help them know you, and photos of parish life show them people like them are already involved. The core four, every week:",
      ],
      postTypes: CORE_FOUR,
      proof: proof.stJoseph,
      firstStep:
        `Post the core four every week: one homily clip, one story post, one social proof post, and one flyer. ${
          noClips ? "Start filming the homily every Sunday, even on a phone and tripod." : a.homilyClips === "occasionally" ? "Film every Sunday homily so a clip goes up every week." : ""
        } If no one on staff can edit video, hire a clipper. Turning homilies into short clips every week is one of the things we handle for parishes.`.replace(/  +/g, " "),
    });
  }

  // 5. Flyers and sign-ups that make saying yes hard
  if (flyerGap) {
    const saw = [flyerMakerLine(a), flyersSeenLine(a), signupHowLine(a)].filter(Boolean);
    problems.push({
      id: "flyers",
      title:
        a.flyerMaker === "ai"
          ? "AI-made flyers tend to look like ads, so people scroll past"
          : a.flyerMaker === "word"
            ? "The flyers are hard to read on a phone"
            : weakFlyers
              ? "The flyers are easy to scroll past"
            : "Saying yes takes more steps than it should",
      saw,
      why: [
        `A flyer that works looks like the parish, is easy to read on a phone, and has one simple next step. ${
          a.flyerMaker === "ai"
            ? "AI-made graphics tend to look like ads, and people scroll right past them. "
            : a.flyerMaker === "word"
              ? "Word documents and bulletin scans are hard to read on a phone, so people skip them. "
              : ""
        }${
          easySignup
            ? ""
            : "And when signing up means calling the office or finding a paper sheet, many people who meant to say yes never get around to it. A short form they can fill out on their phone lets them say yes on the spot."
        }`.trim(),
      ],
      proof:
        "When St. Joseph in Los Banos simplified its sign-up form for the Corpus Christi procession, the share of people who finished it went from about 3% to 30% overnight.",
      firstStep:
        "Make every flyer look like the parish, easy to read on a phone, with one simple next step: a short form people can fill out right inside Facebook or Instagram.",
    });
  }

  // 6. Too few organic posts
  if (infrequent) {
    const saw = [frequencyLine(a)];
    if (!nurtureGap && a.growth === "flat") saw.push("Your follower count has been flat for a year.");
    if (!nurtureGap && a.growth === "shrinking") saw.push("Your follower count is shrinking.");
    problems.push({
      id: "frequency",
      title: "Too few posts to stay on people’s minds",
      saw,
      why: [
        "Regular posting keeps the parish on people’s minds and builds goodwill, so that when the parish asks, people respond. A post or two a week isn’t enough for that. The standard is 3 to 5 posts a week, starting with the core four:",
      ],
      postTypes: CORE_FOUR,
      proof: nurtureGap ? undefined : proof.stJoseph,
      firstStep: "Post at least four times a week, one of each of the core four: a homily clip, a story post, a social proof post, and a flyer.",
    });
  }

  // Diagnosis
  const have = report.categories.filter((c) => c.tier === "high").length;
  let diagnosis: { lead: string; body: string };
  if (problems.length === 0) {
    diagnosis = {
      lead: `${parish} has all five pieces in place.`,
      body: fullGiving
        ? "The parish posts valuable content consistently, runs ads for its key asks, makes saying yes easy, and online giving covers the monthly expenses. The work now is protecting what’s working and building on it."
        : "The parish posts valuable content consistently, runs ads for its key asks, and makes saying yes easy. The next step is growing online giving until it covers all of the monthly expenses.",
    };
  } else {
    diagnosis = {
      lead:
        have === 0
          ? `${parish} doesn’t have the five pieces in place yet.`
          : `${parish} has some of the pieces in place, but not all five yet.`,
      body: `When the parish asks people to join a ministry, come to an event, volunteer, or give, the answer depends on five pieces: valuable content posted consistently, ads that put the ask in front of the right people, flyers people answer, giving that’s easy, and a website that gets people to say yes. That isn’t a failing of your staff. Nobody hands a parish these pieces, and most parish teams are busy serving the parish.`,
    };
  }

  const count = ["", "one", "two", "three"][Math.min(problems.length, 3)];
  const problemsIntro =
    problems.length === 0
      ? ""
      : problems.length === 1
        ? `Here’s the biggest gap holding ${parishMid} back.`
        : `Here are the ${count} biggest gaps, in order of how much they’re holding ${parishMid} back.`;

  // What's working (up to 3)
  const strengths: string[] = [];
  if (hasAds) strengths.push("You’re already investing in ads, which most parishes aren’t.");
  if (a.homilyClips === "regularly") strengths.push("You post homily clips every week, the strongest posts a parish has.");
  else if (a.mainContent === "value") strengths.push("Most of what you post is helpful video, the kind of post people value most.");
  if (a.onlineGiving === "most" || a.onlineGiving === "all")
    strengths.push(`Online recurring giving already covers ${a.onlineGiving === "all" ? "all" : "most"} of the monthly expenses.`);
  if (easySignup && !weakFlyers) strengths.push("Saying yes is easy: people can sign up online.");
  if (a.frequency === "few" || a.frequency === "daily")
    strengths.push(`You post ${a.frequency === "daily" ? "almost every day" : "2–3 times a week"}, which keeps the parish on people’s minds.`);
  if (a.signups === "lotsNew") strengths.push("When the parish asks, lots of new faces answer.");
  if (site && sitePassed(site) === 4) strengths.push("The website works on a phone, with a Give button and an easy way to sign up.");
  if (strengths.length === 0)
    strengths.push(
      `${fmt(a.attendance)} people come to Mass at ${parishMid} every weekend. That community is the foundation everything else builds on.`,
    );

  const date = (lead.date ?? new Date()).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "America/Los_Angeles",
  });

  return {
    report,
    parish,
    location: `${a.city}, ${a.state}`,
    preparedFor: (lead.name ?? "").trim(),
    greeting: lead.greeting ?? "Parish Leader",
    date,
    diagnosis,
    problemsIntro,
    problems: problems.slice(0, 3),
    strengths: strengths.slice(0, 3),
    nextStep: `Book a free Parish Growth Review. We’ll go over this scorecard with you and ${
      problems.length
        ? `map out how to put the missing pieces in place at ${parishMid}, including what it would cost`
        : `look at where ${parishMid} can grow from here`
    }. We ask that the pastor join the call.`,
  };
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Short cover email for the Zap to send with the letter PDF attached, per
// the voice guide's sample (a plain personal email, not a branded one).
// Inline styles only. Links to the letter in case the attachment is lost.
// takenBy: set when a staff member took it for their pastor. The email then
// goes to the pastor, with the staff member copied (Joe, 2026-12-21).
export function coverEmailHtml(
  d: ScorecardDoc,
  pdfUrl: string,
  greeting: string,
  topProblem: string,
  takenBy = "",
): string {
  const navy = "#1b2a4a";
  const sans = "font-family:-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;";
  const p = `${sans}font-size:16px;line-height:1.6;color:${navy};margin:0 0 16px 0;`;
  const a = `color:${navy};font-weight:600;`;
  const parish = d.parish === "Your parish" ? "your parish" : d.parish;
  return `<!doctype html><html><body style="margin:0;padding:24px 16px;background:#ffffff;">
<div style="max-width:560px;">
<p style="${p}">${esc(greeting)}</p>
${
  takenBy
    ? `<p style="${p}">${esc(takenBy)} took the Parish Invitation Scorecard for ${esc(parish)} and asked me to send you the results, so I&rsquo;ve copied ${esc(takenBy)} here. Your letter is attached (you can also <a href="${esc(pdfUrl)}" style="${a}">open it here</a>).</p>
<p style="${p}">The parish scored ${d.report.score} out of 100. The biggest thing holding it back right now: ${esc(topProblem)}. The letter walks through what we found and the first step.</p>`
    : `<p style="${p}">Thank you for taking the Parish Invitation Scorecard. Your letter for ${esc(parish)} is attached (you can also <a href="${esc(pdfUrl)}" style="${a}">open it here</a>).</p>
<p style="${p}">Your score is ${d.report.score} out of 100. The biggest thing holding the parish back right now: ${esc(topProblem)}. The letter walks through what we found and the first step.</p>`
}
<p style="${p}">If you&rsquo;d like help putting it into practice, I&rsquo;m happy to go over it with you on a <a href="${esc(SCORECARD_BOOKING_URL)}" style="${a}">free call</a>. No need to make any decisions.</p>
${takenBy ? `<p style="${p}">${esc(takenBy)}, thank you for taking the time to do this for the parish.</p>\n` : ""}<p style="${p}">God bless,<br>Joe Jarrell</p>
</div></body></html>`;
}

// One sentence explaining why the total is lower than the categories add up
// to. Null when no cap applied.
export function capNote(r: ScorecardReport): string | null {
  if (!r.cap) return null;
  const why = {
    noAds: "without ongoing ads for the parish’s key asks",
    noGiving: "while online recurring giving covers less than a quarter of the monthly expenses",
    flyers: "while most of your feed is flyers",
  }[r.cap.reason];
  return `Your categories add up to ${r.rawScore}, but ${why} the total is capped at ${r.cap.at}.`;
}

// Plain-text version for the CRM / lead notification.
export function docToText(d: ScorecardDoc): string {
  const out = [
    `${d.parish} (${d.location}) scored ${d.report.score}/100: ${d.report.band.label}`,
    "",
    `${d.diagnosis.lead} ${d.diagnosis.body}`,
    "",
  ];
  d.problems.forEach((p, i) => {
    out.push(`${i + 1}. ${p.title}`, `   Saw: ${p.saw.join(" ")}`, `   First step: ${p.firstStep}`, "");
  });
  out.push("What's working:", ...d.strengths.map((s) => `- ${s}`), "", "Scores:");
  for (const c of d.report.categories) out.push(`- ${c.label}: ${c.checked ? `${STANDING_LABEL[c.standing]}, ` : "not checked, "}${c.points}/${c.max}`);
  const note = capNote(d.report);
  if (note) out.push(note);
  return out.join("\n");
}
