import Image from "next/image";
import { Check } from "lucide-react";
import ScrollToBookingButton from "@/components/ScrollToBookingButton";
import { REDESIGNS } from "@/data/freeWebsite";
import BeforeAfterSlider from "./BeforeAfterSlider";
import { BrowserFrame } from "./StylePicker";
import FreeWebsiteForm from "./FreeWebsiteForm";
import StoryRail, { type StoryStep } from "@/components/results/StoryRail";

// The free website redesign landing page (/free-website). One goal: get the
// parish's current site address. The form sits at #book so the shared
// top-bar button scrolls to it.

const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-full px-10 py-4 text-base font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const BUTTON = `${BUTTON_BASE} bg-lapis text-vellum shadow-lapis/30 hover:bg-lapis-deep`;
const BUTTON_GOLD = `${BUTTON_BASE} bg-gilt-light text-ink shadow-black/40 hover:bg-[#e0bf75]`;
const BUTTON_LABEL = "Get My Free Redesign";
const h2 = "font-serif text-4xl font-medium leading-[1.08] text-balance sm:text-5xl";

const hero = REDESIGNS.find((r) => r.key === "st-patrick")!;

const INCLUDED = [
  "The whole website, not just a homepage",
  "Mass and confession times right on the homepage",
  "A Plan Your Visit page with a simple sign-up form",
  "Events, bulletins, and ministries, all easy to find",
  "A clear Give button",
  "Built for phones first",
  "English and Spanish, if your parish needs it",
  "Your content and photos moved over for you",
];

// How a live site updates itself (the paid hosting service), on the same
// scroll-drawn gold line as /results and /free-guide. Claims match the site
// editor SOP: the weekly job (Mondays) reads the bulletin and posts events
// and parish updates to the homepage; it never changes Mass times or pages.
// Everything else goes through Clip (next section).
const AUTO_STEPS: StoryStep[] = [
  {
    marker: "1",
    label: "Every Monday",
    title: "It reads your latest bulletin",
    body: <p>Your website opens the newest bulletin on its own. Nobody has to upload, forward, or remember&nbsp;anything.</p>,
  },
  {
    marker: "2",
    label: "Automatically",
    title: "It picks out what’s coming up",
    body: (
      <p>
        Upcoming events, ministry news, and announcements, like a canceled Mass
        or a church closed for snow. Holy days are added three weeks&nbsp;ahead.
      </p>
    ),
  },
  {
    marker: "3",
    label: "All week long",
    title: "It puts them on the front page",
    body: <p>Everything new goes right on the homepage, so parishioners always know what&rsquo;s&nbsp;happening.</p>,
  },
];

// Real screenshots of Clip's Website tab (St. Rocco), shown under "Just ask".
const CLIP_SHOTS = [
  { src: "/images/free-website/clip-ask.png", width: 1419, height: 805, alt: "Clip's Website tab: a single box asking what should change on your website" },
  {
    src: "/images/free-website/clip-conversation.png",
    width: 1366,
    height: 847,
    alt: "A parish asks Clip to add their new social media coordinator; Clip asks for her last name and photo, and the parish sends both",
  },
];

const FAQS: { question: string; answer: string[] }[] = [
  {
    question: "What’s the catch?",
    answer: [
      "The redesign is free, with no ads, no sponsor, and no obligation. We build it so you can see exactly what your parish could have.",
      "If you’d like to use it, putting it live on your domain and hosting it is a paid service, and it includes the weekly bulletin updates and Clip. We’ll give you a clear price before anything moves forward, and we never touch your current website in the meantime.",
    ],
  },
  {
    question: "Who do you build for?",
    answer: [
      "Roman Catholic parishes (Eastern Catholic parishes too), Episcopal parishes, and Eastern Orthodox parishes. That’s who we know best, and who our websites are designed for.",
      "If your church belongs to another tradition, we’re grateful you thought of us, but the free redesign isn’t something we can offer.",
    ],
  },
  {
    question: "What happens if we want to use it?",
    answer: [
      "Just tell us. We install it on your domain and host it for you. Your email and online giving stay as they are, old links are redirected, and your old site stays up until the day the new one replaces it.",
    ],
  },
  {
    question: "Does our pastor need to be involved?",
    answer: [
      "Yes. He’s the one who decides, so we send the new website to him. If you’re on staff, we copy you and let him know you asked for it.",
    ],
  },
  {
    question: "Who keeps it up to date?",
    answer: [
      "Mostly, nobody has to. Each week the website reads your bulletin and posts new events and parish updates on its own. For anything else (a new staff member, new Mass times, a flyer), you tell Clip in plain words or send a photo, check the change, and tap yes.",
    ],
  },
  {
    question: "What do you need from us?",
    answer: [
      "Nothing. We find your current website and pull your Mass times, ministries, and photos from it. If you have better photos or something you’d like changed, you can tell us on the next page. No website yet? We’ll email to ask for your Mass times and a few photos.",
    ],
  },
];

export default function FreeWebsiteContent() {
  return (
    <>
      {/* Hero: headline, subheading, before/after, then the button, all
          above the fold. Phones (Safari and Instagram show ~600-650px; the
          top bar stays hidden until the visitor scrolls past this hero, see
          BookingAnnouncementBar revealAfter): big headline, graphic at 86%
          width; the dark band fills at least the whole screen (lvh = with
          the browser's bars hidden) so the light page never peeks in.
          Larger screens: the graphic's width follows the screen height
          (16:10 plus its 40px bar) so the button stays in view; 26rem =
          headline + subheading + button + spacing (no top bar over the hero
          on any screen). */}
      <section id="hero" className="min-h-lvh bg-ink px-6 pb-12 pt-14 text-center sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-balance font-serif text-[2.6rem] font-medium leading-[1.04] text-vellum motion-safe:animate-fade-up sm:text-5xl lg:text-6xl">
            A Beautiful Parish Website That Updates&nbsp;Itself
          </h1>
          <p
            className="mx-auto mt-5 max-w-2xl text-balance text-[0.95rem] leading-snug text-vellum/80 motion-safe:animate-fade-up sm:mt-5 sm:text-xl sm:leading-normal"
            style={{ animationDelay: "240ms" }}
          >
            We&rsquo;ll build it free with your photos and information, ready
            to see in 72&nbsp;hours. If you love it, launch it affordably, and
            your staff never has to update&nbsp;it.
          </p>
        </div>
        <div
          className="mx-auto mt-9 w-[86%] motion-safe:animate-fade-up sm:mt-8 sm:w-[min(60rem,calc((100svh-26rem-2.5rem)*1.6))] sm:min-w-[24rem]"
          style={{ animationDelay: "320ms" }}
        >
          <BrowserFrame>
            <BeforeAfterSlider before={hero.before} after={hero.after} afterVideo={hero.afterVideo} start={58} priority />
          </BrowserFrame>
        </div>
        <div className="mt-11 motion-safe:animate-fade-up sm:mt-8" style={{ animationDelay: "400ms" }}>
          <ScrollToBookingButton className={`${BUTTON_GOLD} px-11! py-[1.15rem]! text-lg! sm:px-10! sm:py-4! sm:text-base!`}>{BUTTON_LABEL}</ScrollToBookingButton>
          <p className="mt-3.5 text-sm text-vellum/55">No cost. No&nbsp;obligation.</p>
        </div>
      </section>

      {/* How it updates itself: gold line draws down as they scroll */}
      <section className="px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-gilt">Once your new website is&nbsp;live</p>
            <h2 className={`mt-4 ${h2}`}>How does it update&nbsp;itself?</h2>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-ink/70">
              Every week, on its own. Your staff doesn&rsquo;t have to remember
              it, so they can spend their time on&nbsp;ministry.
            </p>
          </div>
          <div className="mx-auto mt-16 max-w-2xl sm:mt-20">
            <StoryRail steps={AUTO_STEPS} />
          </div>
        </div>
      </section>

      {/* Anything else: Clip */}
      <section className="bg-vellum-deep px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className={h2}>But what if we want something specific&nbsp;changed?</h2>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-ink/70">
              Just tell Clip, your website assistant, what you want changed in
              plain words. One tap puts it on your&nbsp;website.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-2 md:items-start">
            {CLIP_SHOTS.map((shot) => (
              <Image
                key={shot.src}
                src={shot.src}
                width={shot.width}
                height={shot.height}
                alt={shot.alt}
                sizes="(min-width: 1024px) 31rem, (min-width: 768px) 46vw, 100vw"
                className="h-auto w-full rounded-2xl shadow-2xl shadow-ink/25 ring-1 ring-ink/10"
              />
            ))}
          </div>
          <div className="mt-14 text-center">
            <ScrollToBookingButton className={BUTTON}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>

      {/* What you get */}
      <section className="px-6 py-20 sm:py-28">
        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[1fr_1.1fr] md:items-center">
          <div>
            <h2 className={h2}>What you get in 72&nbsp;hours</h2>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-ink/70">
              Not a sketch or a sample page. A real, working website with your
              parish&rsquo;s information, live at a private link you can share
              with your staff and finance&nbsp;council.
            </p>
          </div>
          <ul className="rounded-3xl bg-white px-7 py-6 shadow-2xl shadow-ink/10 ring-1 ring-ink/5 sm:px-9">
            {INCLUDED.map((item) => (
              <li key={item} className="flex items-start gap-3 border-b border-ink/10 py-4 text-lg leading-snug last:border-b-0">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" strokeWidth={3} aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* The form */}
      <section id="book" className="scroll-mt-16 bg-vellum-deep px-6 py-20 sm:py-28">
        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div className="text-center md:text-left">
            <h2 className={h2}>See what your parish&rsquo;s website could&nbsp;be</h2>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-ink/70">
              Tell us about your parish and pick a style. On the next page you
              can tell us anything you&rsquo;d like&nbsp;changed.
            </p>
            <ul className="mx-auto mt-8 max-w-sm space-y-3 text-left text-lg md:mx-0">
              {["Delivered in 72 hours", "A live site you can click through", "Your current site stays untouched"].map((p) => (
                <li key={p} className="flex items-center gap-3">
                  <Check className="h-5 w-5 shrink-0 text-emerald-600" strokeWidth={3} aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <FreeWebsiteForm />
        </div>
      </section>

      {/* FAQ */}
      <section className="px-6 py-16 sm:py-24">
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
                  {faq.answer.map((p) => (
                    <p key={p} className="text-pretty">{p}</p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-ink px-6 py-20 text-center text-vellum sm:py-24">
        <div className="mx-auto max-w-2xl">
          <h2 className={h2}>Your parish deserves a website as welcoming as your&nbsp;people</h2>
          <p className="mt-5 text-lg text-vellum/75">Free, live, and in your inbox in 72&nbsp;hours. Then it keeps itself&nbsp;current.</p>
          <div className="mt-8">
            <ScrollToBookingButton className={BUTTON_GOLD}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>
    </>
  );
}
