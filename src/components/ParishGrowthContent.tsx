import type { ReactNode } from "react";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Check, Heart, MessageCircle, ThumbsUp, X } from "lucide-react";
import CalendlyEmbed from "./CalendlyEmbed";
import ScrollToBookingButton from "./ScrollToBookingButton";
import { GROWTH_REVIEW_CALENDLY_URL } from "@/data/booking";
import { PRIEST_TESTIMONIALS } from "@/data/priestTestimonials";
import TitheRoadmap, { type RoadStep } from "./TitheRoadmap";
import StepVideo from "./StepVideo";
import flyer from "../../public/images/proof/core-four/flyer.jpg";
import fbAdScreen from "../../public/images/proof/fb-ad-screen.jpg";
import givingForm from "../../public/images/proof/st-joseph-giving-form.jpg";
import { FacebookLogo, InstagramLogo } from "./SocialIcons";

// The main offer landing page (/parish). Reframed 2026-12-22 around the
// Parish Invitation Scorecard: we build the five pieces that get people to
// say yes (to ministries, volunteering, events, and giving). Three plans
// (Joe, 2026-12-22): Website $250/mo (management only), Full $997/mo (the
// whole system, the clear ideal choice), and Premium $30k/yr (adds the
// on-site filming trip, giving campaigns, and Plan Your Visit campaigns).
// /monthly-giving redirects here.

const CALENDLY_URL = GROWTH_REVIEW_CALENDLY_URL;

// The three plans (Joe, 2026-12-22). Website and Premium frame Full as
// the obvious choice.
const FULL_PLAN = [
  "Up to 12 homily clips a month, edited and posted",
  "Steady weekly posts and flyers that make saying yes easy",
  "15 targeted ad campaigns a year for your ministries, volunteer roles, and events",
  "A landing page for every campaign, including a giving page with your giving form built in",
  "A complete website redesign, then we keep it up\u00a0to\u00a0date for\u00a0you",
];
const WEBSITE_PLAN = [
  "We keep your parish website up\u00a0to\u00a0date",
  "Send us changes and we make\u00a0them",
];
const PREMIUM_PLAN = [
  "Everything in the full\u00a0system",
  "We fly out to film your pastor and\u00a0parish",
  "Recurring giving campaigns, filmed and\u00a0launched",
  "Plan Your Visit campaigns that welcome\u00a0newcomers",
];

const FAQS = [
  {
    question: "How much does it cost?",
    answer: [
      "Most parishes choose the full system at $997 a month: homily clips, posts, flyers, ads, landing pages, and your website. If you only need your website kept up to date, that’s $250 a month.",
      "Premium is $30,000 a year. It adds an on-site filming trip with your pastor and parish, recurring giving campaigns, and Plan Your Visit campaigns. Ad spend is separate and charged directly to your parish by Meta.",
    ],
  },
  {
    question: "Is there a contract?",
    answer: ["Not for the monthly plans. They’re month to month, and you can cancel anytime. Premium is a yearly plan."],
  },
  {
    question: "What do the ads ask people to do?",
    answer: [
      "Whatever matters most to your parish right now: join a ministry, fill a volunteer role, come to an event or retreat, or tour your school. That’s 15 campaigns a year.",
    ],
  },
  {
    question: "We’re already too busy. How would we manage this?",
    answer: [
      "You shouldn’t have to manage it. We handle the strategy, editing, posting, flyers, ads, and your website.",
      "Your staff let us know what’s coming up and welcome the people who say yes.",
    ],
  },
  {
    question:
      "We have other priorities right now. Why should this be one of them?",
    answer: [
      "This isn’t another project for your staff to run. It helps more of your people see what your parish already offers and say yes to it, from joining a ministry to giving monthly.",
    ],
  },
];

// The five pieces on the roadmap (Joe, 2026-12-22): valuable content, ads,
// flyers, giving, and a website that converts. Not identical to the
// Scorecard's five pieces.
function PieceVisual({ image, alt, caption }: { image: StaticImageData; alt: string; caption?: string }) {
  return (
    <figure className="mx-auto w-fit">
      <Image
        src={image}
        alt={alt}
        sizes="(min-width: 640px) 300px, 70vw"
        className="mx-auto h-72 w-auto max-w-full rounded-2xl object-contain shadow-2xl shadow-ink/20 ring-1 ring-ink/5 sm:h-80"
      />
      {caption && <figcaption className="mt-3 text-center text-sm text-ink/55">{caption}</figcaption>}
    </figure>
  );
}

const STEPS: RoadStep[] = [
  {
    letter: "1",
    title: "Post valuable content consistently",
    body: "Most parishes only post flyers, and a flyer asks without giving anything back. Homily clips are an easy way to give people something good every week, so they know and trust your parish before you ask.",
    visual: (
      <StepVideo
        frame="phone"
        src="/videos/fr-dalton-homily-clip.mp4"
        poster="/videos/fr-dalton-homily-clip.jpg"
        label="A homily clip of Fr. Dalton Rodgers with captions"
        caption="Fr. Dalton Rodgers, St. Joseph, Los Banos, CA"
        sound
      />
    ),
  },
  {
    letter: "2",
    title: "Ask with ads",
    body: "Targeted Facebook and Instagram ads put your most important asks in front of parishioners and neighbors: a ministry, a volunteer role, an event.",
    visual: (
      <PieceVisual
        image={fbAdScreen}
        alt="Facebook ad inviting St. Patrick parishioners and friends to the annual parish picnic"
        caption="St. Patrick’s, South Hadley, MA"
      />
    ),
  },
  {
    letter: "3",
    title: "Flyers people answer",
    body: "Clean, good-looking flyers with one clear next step, so saying yes takes a few seconds.",
    visual: <PieceVisual image={flyer} alt="A parish event flyer with one clear way to sign up" />,
  },
  {
    letter: "4",
    title: "Make giving easy",
    body: "Online recurring giving should cover your parish’s monthly expenses. Full giving campaigns, filmed on site with your pastor, are part of Premium.",
    visual: (
      <PieceVisual
        image={givingForm}
        alt="St. Joseph monthly giving page with gift amounts and a short sign-up form"
        caption="Giving page we built for St. Joseph, Los Banos"
      />
    ),
  },
  {
    letter: "5",
    title: "A website that gets people to say yes",
    body: "Every ad and post should send people somewhere that works. A Plan Your Visit campaign goes to a Plan Your Visit form that works. A giving campaign goes to a giving page. A professional website turns interest into a\u00a0yes.",
    visual: (
      <StepVideo
        frame="browser"
        src="/videos/free-website-st-patrick-after.mp4"
        poster="/images/free-website/st-patrick-after-poster.jpg"
        label="St. Patrick’s parish website with Plan Your Visit and Give buttons"
        caption="St. Patrick’s, South Hadley, MA"
      />
    ),
  },
];

// Results under the video: one featured, three supporting. All approved
// for the scorecard letter (src/data/scorecard.ts) or the homepage.
const FEATURED = {
  stat: "65",
  label: "young adults asked about young adult events in 60 days",
  pill: "Targeted ads plus steady posting",
  who: "St. Patrick’s, South Hadley, MA",
};
const RESULTS = [
  { stat: "2×", label: "monthly recurring giving in a week, after a proper giving page", who: "St. Joseph, Los Banos, CA" },
  { stat: "0→320", label: "Instagram followers in the first 30 days", who: "Ss. John & James, West Warwick, RI" },
  { stat: "$2–3", label: "per sign-up from our ads", who: "Typical for the parishes we work with" },
];

// Us vs. a staff member. Our side is [before, bold, after] so the key words
// stand out, like the comparison cards it's modeled on.
const VERSUS: [[string, string, string], string][] = [
  [["", "Posts go out every week", ", on a plan"], "Posts go out when someone has time"],
  [["", "Helpful videos from your pastor", ", like homily clips"], "No time or editing help, so videos rarely get made"],
  [["", "Targeted ads", " for the asks that matter most"], "No ads, or a boosted post now and then"],
  [["Flyers that ", "make saying yes easy", ""], "Flyers made in a rush that people scroll past"],
  [["A ", "proven strategy", " from a Catholic creator, tested in 12+ dioceses"], "No real plan, and no social media training"],
];

// Pill buttons: navy on light sections, gold on dark ones. Same shape
// everywhere so visitors learn what a button looks like.
const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-full px-10 py-4 text-base font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const BUTTON = `${BUTTON_BASE} bg-lapis text-vellum shadow-lapis/30 hover:bg-lapis-deep`;
const BUTTON_GOLD = `${BUTTON_BASE} bg-gilt-light text-ink shadow-black/40 hover:bg-[#e0bf75]`;
// Shorter label on phones so the button stays on one line
const BUTTON_LABEL = (
  <>
    <span className="sm:hidden">Book Your Free Review</span>
    <span className="hidden sm:inline">Book Your Free 30-Min Parish Growth Review</span>
  </>
);
const h2 = "font-serif text-4xl font-medium leading-[1.08] text-balance sm:text-5xl";

// A platform logo that floats and pulses while reactions pop up off it.
function PlatformEmblem({
  color,
  shape,
  delay,
  reactions,
  children,
}: {
  color: string;
  shape: string;
  delay: string;
  reactions: [ReactNode, ReactNode];
  children: ReactNode;
}) {
  const chip =
    "absolute flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-lg shadow-black/40 motion-safe:animate-emblem-react";
  return (
    <div className="relative motion-safe:animate-emblem-float" style={{ animationDelay: delay }}>
      <span className={`absolute inset-0 opacity-50 blur-2xl ${shape}`} style={{ backgroundColor: color }} />
      <span
        className={`absolute inset-0 border-2 opacity-0 motion-safe:animate-emblem-halo ${shape}`}
        style={{ borderColor: color, animationDelay: delay }}
      />
      <div className="relative">{children}</div>
      <span className={`${chip} -right-3 -top-2`}>{reactions[0]}</span>
      <span className={`${chip} -left-3 top-1`} style={{ animationDelay: "2.5s" }}>{reactions[1]}</span>
    </div>
  );
}

export default function ParishGrowthContent() {
  return (
    <>
      {/* Hero: the video sits on the seam between the dark band and the
          light page. */}
      <section className="pb-14 sm:pb-16">
        <div className="bg-ink px-6 pt-14 sm:pt-20">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-balance font-serif text-[2.2rem] font-medium leading-[1.08] text-vellum motion-safe:animate-fade-up sm:text-6xl">
              Get More People to Say Yes to Your Catholic&nbsp;Parish
            </h1>
            <p className="mx-auto mt-5 max-w-3xl text-balance text-lg text-vellum/80 motion-safe:animate-fade-up" style={{ animationDelay: "240ms" }}>
              Homily clips and steady posts that build trust, then Facebook
              and Instagram ads that invite people to join a ministry,
              volunteer, come to events, and&nbsp;give.
            </p>
          </div>
        </div>
        <div className="relative bg-linear-to-b from-ink from-65% to-transparent to-65% px-6 pt-10">
          {/* Platform logos centered in the dark space on either side of the
              video (wide screens only). */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 bottom-[35%] hidden lg:block">
            <div className="mx-auto grid h-full max-w-7xl grid-cols-[1fr_48rem_1fr] items-center justify-items-center">
              <PlatformEmblem
                color="#0866ff"
                shape="rounded-full"
                delay="0s"
                reactions={[
                  <ThumbsUp key="like" className="h-5 w-5 fill-[#0866ff] text-[#0866ff]" />,
                  <Heart key="love" className="h-5 w-5 fill-[#f33e58] text-[#f33e58]" />,
                ]}
              >
                <FacebookLogo className="h-20 w-20 xl:h-28 xl:w-28" />
              </PlatformEmblem>
              <span />
              <PlatformEmblem
                color="#d6249f"
                shape="rounded-[25%]"
                delay="-2.5s"
                reactions={[
                  <Heart key="love" className="h-5 w-5 fill-[#ff3040] text-[#ff3040]" />,
                  <MessageCircle key="comment" className="h-5 w-5 fill-[#d6249f] text-[#d6249f]" />,
                ]}
              >
                <InstagramLogo className="h-20 w-20 xl:h-28 xl:w-28" />
              </PlatformEmblem>
            </div>
          </div>
          <div className="relative mx-auto aspect-video w-full max-w-3xl overflow-hidden rounded-2xl bg-ink shadow-2xl shadow-ink/30 ring-1 ring-vellum/10">
            <iframe
              src="https://player.vimeo.com/video/1233188537?badge=0&autopause=0&player_id=0&app_id=58479&autoplay=1&muted=1"
              allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              title="Parish Media VSL 1"
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
        </div>

        {/* Real results, right under the video: one featured result, then
            a slim row of supporting results */}
        <div className="mx-auto mt-12 max-w-5xl px-6 md:mt-16">
          <div className="grid items-center gap-6 rounded-3xl bg-linear-to-br from-lapis to-lapis-deep px-8 py-10 text-vellum shadow-2xl shadow-lapis/30 ring-1 ring-white/5 sm:px-12 md:grid-cols-[auto_1fr] md:gap-12 md:py-12">
            <p className="text-center font-serif text-8xl font-medium leading-none text-gilt-light sm:text-9xl md:text-left">
              {FEATURED.stat}
            </p>
            <div className="text-center md:text-left">
              <p className="text-balance font-serif text-3xl font-medium leading-tight sm:text-4xl">
                {FEATURED.label}
              </p>
              <p className="mt-4 inline-block rounded-full bg-gilt-light px-4 py-1.5 text-base font-semibold text-ink">
                {FEATURED.pill}
              </p>
              <p className="mt-5 text-pretty text-base text-vellum/65">
                {FEATURED.who}
              </p>
            </div>
          </div>

          <dl className="mt-6 grid gap-4 sm:grid-cols-3 sm:gap-5">
            {RESULTS.map((f) => (
              <div key={f.who} className="rounded-2xl bg-white px-6 py-8 text-center shadow-lg shadow-ink/5 ring-1 ring-ink/5">
                <dt className="sr-only">{f.who}</dt>
                <dd>
                  <span className="block font-serif text-5xl font-medium text-lapis">{f.stat}</span>
                  <span className="mx-auto mt-3 block max-w-[15rem] text-balance text-ink/80">{f.label}</span>
                  <span className="mx-auto mt-3 block max-w-[15rem] text-balance text-sm text-ink/50">{f.who}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mx-auto mt-12 max-w-3xl px-6 text-center md:mt-14">
          <ScrollToBookingButton className={BUTTON}>{BUTTON_LABEL}</ScrollToBookingButton>
        </div>
      </section>

      {/* What other priests are saying */}
      <section className="bg-ink px-6 py-16 text-vellum sm:py-24">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className={h2}>What other priests are&nbsp;saying</h2>
          <div className="mt-12 grid gap-12 md:grid-cols-3 md:gap-8">
            {PRIEST_TESTIMONIALS.map((t) => (
              <div key={t.name}>
                <div className="relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-[1.6rem] border-[6px] border-black/60 bg-black shadow-2xl shadow-black/50 ring-1 ring-vellum/15">
                  <iframe
                    src={`https://player.vimeo.com/video/${t.videoId}?badge=0&autopause=0&player_id=0&app_id=58479`}
                    className="absolute inset-0 h-full w-full"
                    allow="autoplay; fullscreen; picture-in-picture; clipboard-write; encrypted-media; web-share"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                    title={`${t.name} testimonial for Parish Media Company`}
                  />
                </div>
                <p className="mt-5 font-serif text-xl font-semibold">{t.name}</p>
                <p className="mx-auto mt-1 max-w-[280px] text-pretty text-sm text-vellum/60">{t.role}</p>
              </div>
            ))}
          </div>
          <div className="mt-12">
            <ScrollToBookingButton className={BUTTON_GOLD}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>

      {/* The difference: us vs. a staff member, then what staff do instead */}
      <section className="bg-vellum-deep px-6 py-20 sm:py-28 lg:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className={h2}>&ldquo;But we already have someone posting on our social&nbsp;media.&rdquo;</h2>
            <p className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-ink/70">
              We don&rsquo;t doubt it. But they&rsquo;re posting as an extra
              admin task, with no targeted ads and no real plan to get people
              to say&nbsp;yes.
            </p>
          </div>

          <div className="mx-auto mt-14 grid max-w-4xl items-center md:grid-cols-2">
            {/* Us: raised white card */}
            <div className="relative z-10 rounded-3xl bg-white px-7 py-9 shadow-2xl shadow-ink/15 ring-1 ring-ink/5 sm:px-10">
              <p className="text-balance text-center font-serif text-3xl font-semibold text-lapis md:min-h-[4.5rem]">We run the whole system</p>
              <ul className="mt-6 border-t border-ink/15">
                {VERSUS.map(([us]) => (
                  <li key={us.join("")} className="flex items-center gap-3 border-b border-ink/10 py-4 text-lg leading-snug last:border-b-0 md:min-h-24">
                    <Check className="h-5 w-5 shrink-0 text-emerald-600" strokeWidth={3} aria-hidden="true" />
                    <span>
                      {us[0]}
                      <strong className="font-semibold text-ink">{us[1]}</strong>
                      {us[2]}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Staff member: flatter card tucked behind */}
            <div className="-mt-4 rounded-b-3xl bg-vellum/70 px-7 pb-9 pt-12 ring-1 ring-ink/5 md:-ml-4 md:mt-0 md:rounded-3xl md:py-9 md:pl-12 md:pr-8">
              <p className="text-balance text-center font-serif text-3xl font-medium text-ink/65 md:min-h-[4.5rem]">A staff member runs it on the side</p>
              <ul className="mt-6 border-t border-ink/10">
                {VERSUS.map(([, them]) => (
                  <li key={them} className="flex items-center gap-3 border-b border-ink/10 py-4 text-lg leading-snug text-ink/60 last:border-b-0 md:min-h-24">
                    <X className="h-5 w-5 shrink-0 text-rubric" strokeWidth={3} aria-hidden="true" />
                    <span>{them}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* The question every pastor asks next: open, no box */}
          <div className="mx-auto mt-20 max-w-2xl text-center">
            <p className="text-balance text-xl font-medium text-ink/60 sm:text-2xl">
              So what does our staff member do&nbsp;instead?
            </p>
            <p className="mt-3 font-serif text-6xl font-medium text-lapis sm:text-7xl">Ministry.</p>
            <p className="mx-auto mt-5 max-w-lg text-balance text-lg leading-relaxed text-ink/75">
              We get people ready to join a ministry, volunteer, come to an
              event, or give. Your staff member welcomes them and gets them
              over the finish line. It&rsquo;s a perfect role for a communications&nbsp;person.
            </p>
          </div>

          <div className="mt-12 text-center">
            <ScrollToBookingButton className={BUTTON}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>

      {/* The five pieces from the Parish Invitation Scorecard */}
      <TitheRoadmap
        heading={<>The 5 pieces that get people to say&nbsp;yes</>}
        subheading={<>Nurture first, then ask. These are the five pieces our Parish Invitation Scorecard measures, and we build them for&nbsp;you.</>}
        steps={STEPS}
        destination={<>More people saying yes when your parish&nbsp;asks</>}
        after={
          <p className="mt-16 text-center text-lg text-ink/70">
            Not sure which pieces you&rsquo;re missing?{" "}
            <Link href="/scorecard" className="font-semibold text-lapis underline decoration-gilt decoration-2 underline-offset-4 hover:text-lapis-deep">
              Take the free Parish Invitation&nbsp;Scorecard
            </Link>
          </p>
        }
      />

      {/* Pricing: the full system in the middle as the clear choice */}
      <section className="bg-ink px-6 py-20 text-vellum sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <h2 className={h2}>Pricing</h2>
            <p className="mt-5 text-lg text-vellum/75">Monthly plans are month to month. Cancel&nbsp;anytime.</p>
          </div>

          <div className="mx-auto mt-14 grid max-w-md gap-6 lg:max-w-none lg:grid-cols-[1fr_1.35fr_1fr] lg:items-center">
            {/* Website: management only */}
            <div className="order-2 rounded-3xl px-8 py-10 ring-1 ring-vellum/20 lg:order-none">
              <p className="font-serif text-3xl font-semibold">Website</p>
              <p className="mt-1 text-vellum/60">Website management&nbsp;only</p>
              <p className="mt-4 font-serif text-5xl font-medium text-gilt-light">
                $250<span className="font-sans text-xl font-normal text-vellum/60"> a&nbsp;month</span>
              </p>
              <ul className="mt-8 space-y-4">
                {WEBSITE_PLAN.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-lg leading-snug">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-gilt-light" strokeWidth={3} aria-hidden="true" />
                    <span className="text-pretty">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-pretty text-vellum/60">No content, ads, or&nbsp;campaigns.</p>
            </div>

            {/* Full: the whole system, the ideal choice */}
            <div className="order-1 rounded-3xl bg-vellum px-8 py-10 text-ink shadow-2xl shadow-black/40 ring-2 ring-gilt-light sm:px-10 lg:order-none">
              <p className="inline-block rounded-full bg-gilt-light px-4 py-1 text-sm font-semibold text-ink">Most parishes choose&nbsp;this</p>
              <p className="mt-4 font-serif text-3xl font-semibold">The full&nbsp;system</p>
              <p className="mt-4 font-serif text-6xl font-medium text-lapis">
                $997<span className="font-sans text-xl font-normal text-ink/60"> a&nbsp;month</span>
              </p>
              <ul className="mt-8 space-y-4">
                {FULL_PLAN.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-lg leading-snug">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-emerald-600" strokeWidth={3} aria-hidden="true" />
                    <span className="text-pretty">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Premium: on-site filming, giving and Plan Your Visit campaigns */}
            <div className="order-3 rounded-3xl px-8 py-10 ring-1 ring-vellum/20 lg:order-none">
              <p className="font-serif text-3xl font-semibold">Premium</p>
              <p className="mt-1 text-vellum/60">For parishes ready to go&nbsp;all&nbsp;in</p>
              <p className="mt-4 font-serif text-5xl font-medium text-gilt-light">
                $30,000<span className="font-sans text-xl font-normal text-vellum/60"> a&nbsp;year</span>
              </p>
              <ul className="mt-8 space-y-4">
                {PREMIUM_PLAN.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-lg leading-snug">
                    <Check className="mt-1 h-5 w-5 shrink-0 text-gilt-light" strokeWidth={3} aria-hidden="true" />
                    <span className="text-pretty">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mx-auto mt-12 max-w-xl text-center text-pretty text-vellum/60">
            Ad spend is separate and charged directly to your parish by&nbsp;Meta.
          </p>
          <div className="mt-10 text-center">
            <ScrollToBookingButton className={BUTTON_GOLD}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>

      {/* Before you book + Calendly */}
      <section id="book" className="scroll-mt-20 px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className={h2}>Before you book&hellip;</h2>
          <p className="mt-5 text-pretty text-lg text-ink/75">
            To make this conversation as useful as possible for your parish,{" "}
            <strong className="font-semibold text-ink">we ask that the pastor join the call.</strong>{" "}
            Assistant priests, deacons, and office staff are welcome to book,
            provided they can bring the pastor into the&nbsp;meeting.
          </p>
        </div>
        <div className="mx-auto mt-10 max-w-3xl">
          {/* No trackScheduleEvent here: Calendly redirects to
              /call-confirmed after booking, which fires Schedule. */}
          <CalendlyEmbed url={CALENDLY_URL} />
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-vellum-deep px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-2xl">
          <h2 className={`text-center ${h2}`}>Frequently asked&nbsp;questions</h2>
          <div className="mt-10 border-t-2 border-ink">
            {FAQS.map((faq) => (
              <details key={faq.question} className="group border-b border-ink/15">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-6 text-left font-serif text-xl font-medium [&::-webkit-details-marker]:hidden">
                  <span className="text-pretty">{faq.question}</span>
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center text-gilt transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.25} className="h-4 w-4">
                      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </summary>
                <div className="space-y-3 pb-7 text-ink/75">
                  {faq.answer.map((paragraph) => (
                    <p key={paragraph} className="text-pretty">{paragraph}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
          <div className="mt-12 text-center">
            <ScrollToBookingButton className={BUTTON}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>
    </>
  );
}
