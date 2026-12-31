import Image, { type StaticImageData } from "next/image";
import { Check } from "lucide-react";
import ScrollToBookingButton from "@/components/ScrollToBookingButton";
import { REDESIGNS, type Redesign } from "@/data/freeWebsite";
import BeforeAfterSlider from "./BeforeAfterSlider";
import { BrowserFrame } from "./StylePicker";
import FreeWebsiteForm from "./FreeWebsiteForm";
import StoryRail, { type StoryStep } from "@/components/results/StoryRail";
import frHalePhoto from "../../../public/images/clients/fr-robert-hale.jpg";
import frDavePhoto from "../../../public/images/clients/fr-dave-aufiero-headshot.png";
import frDeLeoPhoto from "../../../public/images/clients/fr-jared-de-leo.jpg";
import frFlemingPhoto from "../../../public/images/clients/fr-nicholas-fleming.jpg";
import frLintonPhoto from "../../../public/images/clients/fr-nathan-linton.jpg";
import johnLujanPhoto from "../../../public/images/clients/john-lujan-headshot.png";

// The free website redesign landing page (/free-website). Re-aimed 2026-12-31
// (Joe): lead with a beautiful site at a low price, not with auto-updating.
// This page is the current agreement: free redesign, $250 a month, no build
// fee, pay only after approval, month to month, live within 30 days of
// approval. The form sits at #book so the shared top-bar button scrolls to it.

const BUTTON_BASE =
  "inline-flex items-center justify-center rounded-full px-10 py-4 text-base font-semibold shadow-lg transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const BUTTON = `${BUTTON_BASE} bg-lapis text-vellum shadow-lapis/30 hover:bg-lapis-deep`;
const BUTTON_GOLD = `${BUTTON_BASE} bg-gilt-light text-ink shadow-black/40 hover:bg-[#e0bf75]`;
const BUTTON_LABEL = "Get My Free Redesign";
const h2 = "font-serif text-4xl font-medium leading-[1.08] text-balance sm:text-5xl";

const hero = REDESIGNS.find((r) => r.key === "st-patrick")!;

// Us vs. them (Joe, 2026-12-31): one framed panel, us first, a few words
// each. The column says "Many others": some do offer free drafts and low
// monthly prices.
const COMPARE: [topic: string, us: string, them: string][] = [
  ["Free draft", "Whole website", "Sample page"],
  ["Ready in", "72 hours", "Weeks"],
  ["Upfront cost", "$0", "Thousands"],
  ["Weekly updates", "Automatic", "Your staff"],
  ["Other changes", "Ask the WordPress AI\u00a0assistant", "Drag and\u00a0drop"],
];

const STEPS: StoryStep[] = [
  {
    marker: "1",
    title: "We build it",
    body: (
      <p className="text-balance">
        Tell us your parish and pick a style. Within 72 hours, you&rsquo;ll
        have a private link to your new&nbsp;website.
      </p>
    ),
  },
  {
    marker: "2",
    title: "You review it",
    body: (
      <p className="text-balance">
        Share it with your staff and finance council. Ask for as many changes
        as you&nbsp;like.
      </p>
    ),
  },
  {
    marker: "3",
    title: "You decide",
    body: (
      <p className="text-balance">
        If you approve it, we&rsquo;ll have it live within 30 days. If not, you
        owe nothing, and your current website stays as it&nbsp;is.
      </p>
    ),
  },
];

const MONTHLY = [
  "Your complete redesign",
  "Hosting",
  "Homepage events and news updated from your bulletin each\u00a0week",
  "The WordPress AI assistant for any other change. Just type what you\u00a0want.",
];

// Real quotes. Joe asked for "[Parish Media]" in place of his name
// (2026-12-31); every word we changed is in brackets. Fr. Hale's is about his
// new website design (email 2026-11-18; Joe approved it). The others are about
// working with us in general, so don't caption them as website reviews.
const QUOTES: { quote: string; name: string; role: string; photo: StaticImageData; position: string; zoom: number }[] = [
  {
    quote: "I like this website! I think this is the direction we should move\u00a0in!",
    name: "Fr. Robert Hale",
    role: "Pastor, St.\u00a0Rose Family of\u00a0Parishes, Springfield,\u00a0OH",
    photo: frHalePhoto,
    position: "50% 0%",
    zoom: 1,
  },
  {
    quote: "[Parish Media\u2019s] work has been great. Easter Mass was the most packed it\u2019s ever\u00a0been.",
    name: "Fr. Jared DeLeo",
    role: "Pastor, St. Monica, Palatka,\u00a0FL",
    photo: frDeLeoPhoto,
    position: "50% 15%",
    zoom: 1,
  },
  {
    quote: "I highly recommend [Parish Media] for what [they\u2019ve] done for our\u00a0parish.",
    name: "Fr. Nicholas Fleming",
    role: "Pastor, Ss. John and James, West\u00a0Warwick,\u00a0RI",
    photo: frFlemingPhoto,
    position: "50% 20%",
    zoom: 1.8,
  },
  {
    quote: "[Parish Media] has been reliable, responsible, flexible, and easy to work with along the\u00a0way.",
    name: "Fr. Nathan Linton",
    role: "Vocations Director, Midwest Capuchin\u00a0Franciscans",
    photo: frLintonPhoto,
    position: "35% 10%",
    zoom: 1.6,
  },
];

const FAQS: { question: string; answer: string[] }[] = [
  {
    question: "What’s the catch?",
    answer: ["There isn’t one. The redesign is free, and there’s no build fee or upfront cost. If you decide to use it, it’s just $250 a\u00a0month."],
  },
  {
    question: "What happens if we cancel?",
    answer: [
      "You keep your domain, your words and photos, and a full copy of your website. Our hosting, weekly updates, and support end, so you’d need a new host. We’ll help you hand it\u00a0over.",
    ],
  },
  {
    question: "Will you take over our domain?",
    answer: ["No. It stays in your parish’s account. We only help point it to the new website when you’re\u00a0ready."],
  },
  {
    question: "What do you need from us?",
    answer: [
      "To start, just the form. If you approve the site, we’ll ask where to send form messages and for your online giving and bulletin\u00a0links.",
    ],
  },
  {
    question: "Who keeps it up to date?",
    answer: [
      "Your bulletin updates the homepage each week. For anything else, your staff just tells the AI assistant in WordPress what to\u00a0change.",
    ],
  },
  {
    question: "Does our pastor need to be involved?",
    answer: ["Yes. The decision is his, so we send the website to him. If you’re on staff, we’ll copy\u00a0you."],
  },
  {
    question: "Who do you build for?",
    answer: [
      "Roman Catholic parishes (Eastern Catholic parishes too), Episcopal parishes, and Eastern Orthodox parishes. That’s who we know best, and who our websites are designed for.",
      "If your church belongs to another tradition, we’re grateful you thought of us, but the free redesign isn’t something we can offer.",
    ],
  },
];

function CheckList({ items, dark = false }: { items: string[]; dark?: boolean }) {
  return (
    <ul className="space-y-4 text-left text-lg leading-snug">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-3.5">
          <Check className={`mt-1 h-5 w-5 shrink-0 ${dark ? "text-gilt-light" : "text-gilt"}`} strokeWidth={2.5} aria-hidden="true" />
          <span className="text-balance">{item}</span>
        </li>
      ))}
    </ul>
  );
}

// Where each slider rests. The Capuchins' film sits on the right half of their
// page, so theirs rests far right to keep it in view.
const SLIDER_START: Record<string, number> = { "st-rocco": 80, capuchins: 88 };

function RedesignCard({ site }: { site: Redesign }) {
  return (
    // An odd last card takes the full row, a little larger.
    <figure className="md:last:odd:col-span-2 md:last:odd:mx-auto md:last:odd:w-full md:last:odd:max-w-3xl">
      <BrowserFrame>
        <BeforeAfterSlider
          before={site.before}
          after={site.after}
          afterVideo={site.afterVideo}
          start={SLIDER_START[site.key] ?? 58}
          sizes="(min-width: 768px) 48rem, 100vw"
        />
      </BrowserFrame>
      <figcaption className="mt-4 text-center">
        <span className="block font-serif text-xl font-medium">{site.parish}</span>
        <span className="mt-0.5 block text-base text-ink/60">
          {site.place}
          {site.notLive && ", new\u00a0design"}
        </span>
      </figcaption>
    </figure>
  );
}

export default function FreeWebsiteContent() {
  return (
    <>
      {/* Hero: headline, subheading, before/after, then the button, all
          above the fold. Phones (Safari and Instagram show ~600-650px; the
          top bar stays hidden until the visitor scrolls past this hero, see
          BookingAnnouncementBar revealAfter): the dark band fills at least
          the whole screen (lvh = with the browser's bars hidden) so the light
          page never peeks in. Larger screens: the graphic's width follows the
          screen height (16:10 plus its 40px bar) so the button stays in view;
          28.5rem = headline + subheading + button + price line + spacing. */}
      <section id="hero" className="min-h-lvh bg-ink px-6 pb-12 pt-14 text-center sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-balance font-serif text-[2.6rem] font-medium leading-[1.04] text-vellum motion-safe:animate-fade-up sm:text-5xl lg:text-6xl">
            A Beautiful New Parish Website in 72&nbsp;Hours
          </h1>
          <p
            className="mx-auto mt-5 max-w-2xl text-balance text-base leading-snug text-vellum/80 motion-safe:animate-fade-up sm:text-xl sm:leading-normal"
            style={{ animationDelay: "240ms" }}
          >
            We&rsquo;ll redesign your whole website for free. If you love it,
            it&rsquo;s $250 a month with no build fee. If you don&rsquo;t, you
            owe&nbsp;nothing.
          </p>
        </div>
        <div
          className="mx-auto mt-9 w-[86%] motion-safe:animate-fade-up sm:mt-8 sm:w-[min(60rem,calc((100svh-28.5rem-2.5rem)*1.6))] sm:min-w-[24rem]"
          style={{ animationDelay: "320ms" }}
        >
          <BrowserFrame>
            <BeforeAfterSlider before={hero.before} after={hero.after} afterVideo={hero.afterVideo} start={58} priority />
          </BrowserFrame>
        </div>
        <div className="mt-11 motion-safe:animate-fade-up sm:mt-8" style={{ animationDelay: "400ms" }}>
          <ScrollToBookingButton className={`${BUTTON_GOLD} px-11! py-[1.15rem]! text-lg! sm:px-10! sm:py-4! sm:text-base!`}>{BUTTON_LABEL}</ScrollToBookingButton>
          <p className="mt-4 text-base font-semibold text-vellum">No credit card needed. No&nbsp;upfront&nbsp;fee.</p>
        </div>
      </section>

      {/* Who we've worked with, in general (not all website clients). */}
      <p id="trusted" className="bg-vellum-deep px-6 py-6 text-center text-lg leading-snug text-ink/75">
        <span className="mx-auto block max-w-5xl text-balance">
          Trusted by the <strong className="font-semibold text-ink">Diocese of&nbsp;Reno</strong>, the{" "}
          <strong className="font-semibold text-ink">Capuchin&nbsp;Franciscans</strong>, and parishes across the&nbsp;country
        </span>
      </p>

      {/* Redesigns */}
      <section className="px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className={h2}>See the difference</h2>
            <p className="mt-5 text-balance text-lg leading-relaxed text-ink/70">
              Old websites get outdated, and people can&rsquo;t find what they
              need. Here&rsquo;s what a fresh start looks&nbsp;like.
            </p>
          </div>
          <div className="mt-14 grid gap-x-10 gap-y-14 md:grid-cols-2">
            {REDESIGNS.filter((site) => site !== hero).map((site) => (
              <RedesignCard key={site.key} site={site} />
            ))}
          </div>
          {/* His words about working with us in general, not about a website. */}
          <blockquote className="mx-auto mt-20 max-w-3xl text-center">
            <span className="relative mx-auto block h-24 w-24 overflow-hidden rounded-full bg-ink/10">
              <Image
                src={johnLujanPhoto}
                alt=""
                fill
                sizes="12rem"
                className="object-cover"
                style={{ objectPosition: "50% 60%", transform: "scale(1.6)", transformOrigin: "57% 54%" }}
              />
            </span>
            <p className="mt-7 text-balance font-serif text-3xl font-medium leading-tight sm:text-[2.6rem]">
              &ldquo;This is fabulous. The level of expertise [Parish&nbsp;Media]
              brings is&nbsp;incredible.&rdquo;
            </p>
            <footer className="mt-6 text-lg">
              <span className="block font-semibold">John Lujan</span>
              <span className="block text-ink/60">Head of Communications, Diocese&nbsp;of&nbsp;Reno</span>
            </footer>
          </blockquote>
        </div>
      </section>

      {/* Us vs. them */}
      <section className="bg-vellum-deep px-4 py-20 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-4xl">
          <h2 className={`text-center ${h2}`}>Why us?</h2>
          <p className="mt-4 text-center text-lg text-ink/70">A simple side-by-side.</p>
          <div className="mt-10 border-4 border-gilt bg-ink px-4 py-4 text-vellum sm:mt-12 sm:px-10 sm:py-7">
            <table className="w-full table-fixed border-collapse text-center text-base leading-snug sm:text-xl">
              <thead>
                <tr>
                  <th scope="col" className="w-[32%] py-4 text-left font-normal text-vellum/60">Feature</th>
                  <th scope="col" className="px-1 py-4 font-serif text-lg font-semibold text-gilt-light sm:text-2xl">Parish Media</th>
                  <th scope="col" className="px-1 py-4 font-serif text-lg font-medium text-vellum/60 sm:text-2xl">Many others</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([topic, us, them]) => (
                  <tr key={topic} className="border-b border-vellum/15 last:border-b-0">
                    <th scope="row" className="py-4 pr-2 text-left font-semibold sm:py-5">{topic}</th>
                    <td className="text-balance px-1 py-4 font-semibold sm:px-4 sm:py-5">{us}</td>
                    <td className="text-balance px-1 py-4 text-vellum/60 sm:px-4 sm:py-5">{them}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* How it works: gold line draws down as they scroll */}
      <section className="px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-2xl">
          <h2 className={`text-center ${h2}`}>You see it before you pay for&nbsp;it</h2>
          <div className="mt-14 sm:mt-16">
            <StoryRail steps={STEPS} />
          </div>
          <div className="mt-14 text-center">
            <ScrollToBookingButton className={BUTTON}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>

      {/* Price */}
      <section className="bg-ink px-6 py-20 text-vellum sm:py-28">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2 md:items-center md:gap-16">
          <div className="text-center md:text-left">
            <h2 className={h2}>$250 a month. No&nbsp;build&nbsp;fee.</h2>
            <p className="mt-5 text-balance text-lg leading-relaxed text-vellum/75">
              Many companies charge thousands of dollars before a new website
              goes live. We&nbsp;don&rsquo;t. You pay nothing upfront, just
              $250&nbsp;a&nbsp;month once you approve&nbsp;it.
            </p>
          </div>
          <div>
            <CheckList items={MONTHLY} dark />
            <p className="mt-7 text-center text-lg font-semibold text-gilt-light md:text-left">Month to month. Cancel&nbsp;anytime.</p>
          </div>
        </div>
      </section>

      {/* Ownership */}
      <section className="px-6 py-20 text-center sm:py-28">
        <div className="mx-auto max-w-2xl">
          <h2 className={h2}>Your website belongs to your&nbsp;parish</h2>
          <p className="mt-6 text-balance text-lg leading-relaxed text-ink/75">
            Your domain stays in your parish&rsquo;s name. Your website is built
            on WordPress, one of the most widely used website platforms in the
            world. If you ever leave, we&rsquo;ll give you a full copy to take
            with&nbsp;you.
          </p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-vellum-deep px-6 py-20 sm:py-28">
        <div className="mx-auto max-w-5xl">
          <h2 className={`text-center ${h2}`}>What it&rsquo;s like to work with&nbsp;us</h2>
          <blockquote className="mx-auto mt-12 max-w-3xl text-center">
            <span className="relative mx-auto block h-20 w-20 overflow-hidden rounded-full bg-ink/10">
              <Image
                src={frDavePhoto}
                alt=""
                fill
                sizes="16rem"
                className="object-cover"
                style={{ objectPosition: "50% 8%", transform: "scale(1.7)", transformOrigin: "50% 8%" }}
              />
            </span>
            <p className="mt-6 text-balance font-serif text-2xl font-medium leading-snug sm:text-[2rem]">
              &ldquo;[Parish&nbsp;Media] has been reliable, responsive, and easy
              to work with. I am grateful for the work that [they&nbsp;have] done
              for our&nbsp;parish.&rdquo;
            </p>
            <footer className="mt-4 text-base">
              <span className="block font-semibold">Fr. Dave Aufiero</span>
              <span className="block text-ink/60">Pastor, St.&nbsp;Patrick&rsquo;s, South&nbsp;Hadley,&nbsp;MA</span>
            </footer>
          </blockquote>
          <div className="mt-16 grid gap-x-16 gap-y-12 md:grid-cols-2">
            {QUOTES.map((q) => (
              <blockquote key={q.name} className="flex items-start gap-5">
                <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full bg-ink/10">
                  <Image
                    src={q.photo}
                    alt=""
                    fill
                    sizes="8rem"
                    className="object-cover"
                    style={{ objectPosition: q.position, transform: `scale(${q.zoom})`, transformOrigin: q.position }}
                  />
                </span>
                <div>
                  <p className="text-balance text-lg leading-relaxed">&ldquo;{q.quote}&rdquo;</p>
                  <footer className="mt-3 text-base">
                    <span className="block font-semibold">{q.name}</span>
                    <span className="block text-balance text-ink/60">{q.role}</span>
                  </footer>
                </div>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* The form */}
      <section id="book" className="scroll-mt-16 px-6 py-20 sm:py-28">
        <div className="mx-auto grid max-w-5xl gap-12 md:grid-cols-[0.9fr_1.1fr] md:items-center">
          <div className="text-center md:text-left">
            <h2 className={h2}>See your parish&rsquo;s new&nbsp;website</h2>
            <p className="mt-5 text-balance text-lg leading-relaxed text-ink/70">
              Tell us about your parish and pick a style. We&rsquo;ll take it
              from&nbsp;there.
            </p>
          </div>
          <FreeWebsiteForm />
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
                  <span className="text-balance">{faq.question}</span>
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
                    <p key={p} className="text-balance">{p}</p>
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
          <h2 className={h2}>Your parish is beautiful. Your website should be&nbsp;too.</h2>
          <p className="mt-5 text-balance text-lg text-vellum/75">See your new website in 72&nbsp;hours, free. No&nbsp;upfront&nbsp;fee.</p>
          <div className="mt-8">
            <ScrollToBookingButton className={BUTTON_GOLD}>{BUTTON_LABEL}</ScrollToBookingButton>
          </div>
        </div>
      </section>
    </>
  );
}
