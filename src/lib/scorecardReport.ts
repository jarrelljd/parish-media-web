// The written scorecard report: a personal letter ("we") that opens with a
// diagnosis, then the 1–3 major problems in order of how much they hold the
// parish back, what's working, the scores, and the next step.
//
// Problem order (Joe's priorities, 2026-11-10):
//   1. Outreach system: ads → Plan a Visit form → fast personal follow-up.
//      Missing a piece = "no outreach system"; all pieces but slow or
//      untracked follow-up = "a leak".
//   2. Posts that don't nurture people toward the parish: no weekly homily
//      clip, or a feed of mostly flyers. The fix is the core four each week
//      (homily clip, connection, social proof, flyer).
//   3. Too few organic posts.
// A low Facebook engagement rate is proof for 2 or 3, not its own problem
// (see scorecardLetter.ts).
//
// Pure: used by the PDF route, the summary page, the quiz teaser, and the
// lead notification. Proof points and post types live in data/scorecard.ts.

import { proof } from "@/data/scorecard";
import {
  SCORECARD_BOOKING_URL,
  buildReport,
  choiceLabel,
  outreachStatus,
  type ScorecardAnswers,
  type ScorecardReport,
} from "@/lib/scorecard";

export type ReportProblem = {
  id: "outreach" | "leak" | "nurture" | "frequency";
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

function roundPopulation(n: number) {
  const step = n >= 100_000 ? 1000 : n >= 10_000 ? 100 : 10;
  return fmt(Math.round(n / step) * step);
}


function adsLine(a: ScorecardAnswers) {
  if (a.ads === "none") return "No paid ads in the last 6 months.";
  if (a.ads === "boosted") return "Only a boosted post or two in the last 6 months, with no ongoing ads.";
  return `You’re running ongoing ads (${choiceLabel("ads", a.ads).replace(/^Yes, ongoing, |^Yes, /, "")}).`;
}

function nextStepLine(a: ScorecardAnswers) {
  return (
    {
      none: "There’s no clear next step for someone who finds you online.",
      massTimes: "Newcomers only find Mass times on your website.",
      contactForm: "Newcomers only have a general contact form.",
      planVisit: "You have a Plan Your Visit page or form.",
      metaForm: "You have a Plan a Visit form on Facebook or Instagram.",
    }[a.nextStep] ?? ""
  );
}

function inquirersLine(a: ScorecardAnswers) {
  if (a.inquirers === "untracked") return "New inquiries aren’t tracked.";
  if (a.inquirers === "0") return "No new people reach out in a typical month.";
  if (a.inquirers === "10+") return "More than 10 new people reach out in a typical month.";
  return `About ${choiceLabel("inquirers", a.inquirers)} new people reach out in a typical month.`;
}

function followUpLine(a: ScorecardAnswers) {
  return (
    {
      sameDay: "New inquiries hear back the same day.",
      twoDays: "New inquiries hear back within 2 days.",
      week: "Follow-up can take up to a week.",
      longer: "Follow-up often takes more than a week.",
      noProcess: "There’s no set process for following up with new inquiries.",
    }[a.followUp] ?? ""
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

  const {
    hasAds,
    hasPlanStep,
    fastFollow,
    tracked,
    missing: outreachMissing,
    leak: outreachLeak,
  } = outreachStatus(a);

  // A feed that's mostly flyers is a page of ads: always a major problem.
  const mostlyFlyers = a.mainContent === "flyers";
  const infrequent = a.frequency === "rarely" || a.frequency === "weekly";
  const homilyGap = a.homilyClips !== "regularly";
  const nurtureGap = homilyGap || mostlyFlyers;

  const problems: ReportProblem[] = [];

  // 1. Outreach system
  if (outreachMissing) {
    problems.push({
      id: "outreach",
      title:
        !hasAds && !hasPlanStep
          ? "There’s no outreach system bringing new people in"
          : hasAds
            ? "Your ads have nowhere to send people"
            : "Nothing is inviting new people to plan a visit",
      saw: [adsLine(a), nextStepLine(a), inquirersLine(a), followUpLine(a)],
      why: [
        "Regular posts mostly reach people who already follow you, and most of them are already your parishioners. To reach families nearby who aren’t coming yet, someone has to invite them directly, on the apps they already scroll. That’s what ads are built for: a targeted invitation to the right people.",
      ],
      works: {
        intro: "An outreach system has three parts:",
        steps: [
          { label: "Ads", text: "aimed at families near the parish, inviting them to plan a first visit." },
          {
            label: "A Plan Your Visit form.",
            text: "It’s usually a simple form inside Facebook or Instagram asking for name and phone number, so saying yes takes ten seconds.",
          },
          { label: "A personal call or text", text: "from the parish, the same day." },
        ],
      },
      proof: `${proof.adsCost} The same system works for event registrations and volunteer drives. ${proof.stPatrick}`,
      firstStep: fastFollow
        ? "Launch a Plan Your Visit campaign on Facebook and Instagram: an ad inviting families nearby, plus a simple name-and-phone form. You already follow up quickly, so the ads and the form are the missing pieces. Building and running them is the part we set up for parishes."
        : "Launch a Plan Your Visit campaign on Facebook and Instagram: an ad inviting families nearby, a simple name-and-phone form, and one person on staff who calls every new name the same day. Building and running the ads is the part we set up for parishes.",
    });
  } else if (outreachLeak) {
    problems.push({
      id: "leak",
      title: "Your outreach system has a leak",
      saw: [adsLine(a), nextStepLine(a), inquirersLine(a), followUpLine(a)],
      why: [
        "Ads and a Plan a Visit form do their job when someone raises their hand. What happens next decides whether they actually come. A call the same day feels like a welcome. A call a week later feels like an afterthought.",
        ...(tracked
          ? []
          : ["And when inquiries aren’t counted, there’s no way to know which ads are working or what each new family costs."]),
      ],
      proof: proof.adsCost,
      firstStep:
        "Keep the Plan Your Visit campaign running, and have every new form lead from Facebook and Instagram go straight to one person’s phone for a call or text the same day. Count every inquiry each month so you can see what’s working.",
    });
  }

  // 2. Nurture: the posts aren't building goodwill (no weekly homily clip,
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
        ? "Your feed reads like a page of ads"
        : noClips
          ? `${isPastor ? "You’re not" : "Your pastor isn’t"} on camera, and there are no homily clips`
          : "Homily clips aren’t a weekly habit yet",
      saw,
      why: [
        (mostlyFlyers
          ? "Every flyer is an ask: come to this, sign up for that, here are the Mass times. A feed made mostly of asks is a page of ads, and people learn to scroll right past it. "
          : "") +
          "Posts have one job: build enough goodwill that when you ask, people say yes. Homily clips give people something for free, stories about the pastor and staff help them know you, and photos of parish life show them people like them already go. That’s what moves people from the screen into the pews. The core four, every week:",
      ],
      postTypes: CORE_FOUR,
      proof: proof.stJoseph,
      firstStep:
        `Post the core four every week: one homily clip, one story post, one social proof post, and one flyer. ${
          noClips ? "Start filming the homily every Sunday, even on a phone and tripod." : a.homilyClips === "occasionally" ? "Film every Sunday homily so a clip goes up every week." : ""
        } If no one on staff can edit video, hire a clipper. Turning homilies into short clips every week is one of the things we handle for parishes.`.replace(/  +/g, " "),
    });
  }

  // 3. Too few organic posts
  if (infrequent) {
    const saw = [frequencyLine(a)];
    if (!nurtureGap && a.growth === "flat") saw.push("Your follower count has been flat for a year.");
    if (!nurtureGap && a.growth === "shrinking") saw.push("Your follower count is shrinking.");
    problems.push({
      id: "frequency",
      title: "Too few posts to stay on people’s minds",
      saw,
      why: [
        "Regular posting keeps the parish on people’s minds and builds goodwill, so that when you do ask, people respond. A post or two a week isn’t enough for that. The standard is the core four, every week:",
      ],
      postTypes: CORE_FOUR,
      proof: nurtureGap ? undefined : proof.stJoseph,
      firstStep: "Post at least four times a week, one of each of the core four: a homily clip, a story post, a social proof post, and a flyer.",
    });
  }

  // Diagnosis
  const sizeLine =
    `a parish of ${fmt(a.attendance)} weekend Massgoers` +
    (population ? `, in a city of about ${roundPopulation(population)} people,` : "");
  let diagnosis: { lead: string; body: string };
  if (outreachMissing) {
    const opener =
      !hasAds && !hasPlanStep
        ? "Right now, nothing is regularly inviting new people to the parish. When someone does find you, there’s no simple way for them to raise their hand."
        : hasAds
          ? "You’re running ads, but there’s no simple way for the people they reach to raise their hand."
          : "You have a way for newcomers to raise their hand, but nothing is regularly inviting them to.";
    diagnosis = {
      lead: `${parish} doesn’t have an outreach system yet.`,
      body: `${opener} That isn’t a failing of your staff. Most parishes we talk to are in the same place. But it’s the main reason ${sizeLine} isn’t seeing new faces each month.`,
    };
  } else if (outreachLeak) {
    diagnosis = {
      lead: `${parish} has the start of an outreach system, but it’s leaking.`,
      body: `You’re inviting new people in and giving them an easy way to respond. ${
        fastFollow
          ? "But no one is counting the people who respond, so there’s no way to know what’s working."
          : "But when someone raises their hand, it can take too long for the parish to reach back, and that’s where new families slip away."
      }`,
    };
  } else if (nurtureGap || infrequent) {
    diagnosis = {
      lead: `${parish} has an outreach system in place. The biggest gap now is your content.`,
      body: "Ads can invite people, but your posts are what make them want to come. Right now your feed isn’t building the goodwill that makes people say yes when you ask.",
    };
  } else {
    diagnosis = {
      lead: `${parish} is doing what most parishes aren’t.`,
      body: "You’re inviting new people in, giving them an easy way to respond, following up fast, and posting content that builds goodwill. The work now is protecting what’s working and sharpening it.",
    };
  }

  const count = ["", "one", "two", "three"][problems.length];
  const problemsIntro =
    problems.length === 0
      ? ""
      : problems.length === 1
        ? `Here’s the biggest problem holding ${parishMid} back.`
        : `Here are the ${count} biggest problems, in order of how much they’re holding ${parishMid} back.`;

  // What's working (up to 3)
  const strengths: string[] = [];
  const engagement = report.categories.find((c) => c.id === "engagement");
  if (hasAds) strengths.push("You’re already investing in ads, which most parishes aren’t.");
  if (hasPlanStep) strengths.push("Newcomers have a clear way to raise their hand.");
  if (fastFollow) strengths.push("New people hear back from the parish quickly.");
  if (a.homilyClips === "regularly") strengths.push("You post homily clips every week, the strongest content a parish has.");
  else if (a.mainContent === "value") strengths.push("Most of what you post is helpful video, the kind of content people value most.");
  if (a.frequency === "few" || a.frequency === "daily")
    strengths.push(`You post ${a.frequency === "daily" ? "almost every day" : "2–3 times a week"}, which keeps the parish on people’s minds.`);
  if (engagement && engagement.tier !== "low" && engagement.facts[0]?.startsWith("A typical post"))
    strengths.push(`Your followers respond when you post. ${engagement.facts[0]}`);
  if (a.growth === "little" || a.growth === "fast") strengths.push("Your following is growing.");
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
      outreachMissing
        ? `show you what an outreach system would look like for ${parishMid}, including what it would cost`
        : problems.length
          ? `map out how to close these gaps at ${parishMid}, including what it would cost`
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
    ? `<p style="${p}">${esc(takenBy)} took the Parish Outreach Scorecard for ${esc(parish)} and asked me to send you the results, so I&rsquo;ve copied ${esc(takenBy)} here. Your letter is attached (you can also <a href="${esc(pdfUrl)}" style="${a}">open it here</a>).</p>
<p style="${p}">The parish scored ${d.report.score} out of 100. The biggest thing holding it back right now: ${esc(topProblem)}. The letter walks through what we found and the first step.</p>`
    : `<p style="${p}">Thank you for taking the Parish Outreach Scorecard. Your letter for ${esc(parish)} is attached (you can also <a href="${esc(pdfUrl)}" style="${a}">open it here</a>).</p>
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
    noSystem: "without an outreach system (ongoing ads and a Plan a Visit step)",
    leak: "until new inquiries get a personal reply within two days and are tracked",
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
  for (const c of d.report.categories) out.push(`- ${c.label}: ${c.points}/${c.max}`);
  const note = capNote(d.report);
  if (note) out.push(note);
  return out.join("\n");
}
