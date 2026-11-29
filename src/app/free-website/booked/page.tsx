import type { Metadata } from "next";
import ScheduleTracker from "@/components/ScheduleTracker";

export const metadata: Metadata = {
  title: "You're Booked | Parish Media Company",
  description: "Your new-website review meeting is booked.",
  // Calendly's Website Review event redirects here after a booking.
  robots: { index: false, follow: false },
};

const EMAIL = "joe@parishmediacompany.com";

const NOTES: React.ReactNode[] = [
  <>Please join from a laptop or desktop computer so I can share my&nbsp;screen.</>,
  <>
    If you need to reschedule, please email me at{" "}
    <a
      href={`mailto:${EMAIL}`}
      className="font-medium text-lapis underline decoration-gilt/60 underline-offset-4 hover:decoration-gilt"
    >
      {EMAIL}
    </a>{" "}
    so I&rsquo;m not left&nbsp;waiting.
  </>,
  <>
    On our call, I&rsquo;d like to focus on design direction and the problems
    we&rsquo;re trying to solve. Your information, logo, and photos are quick
    to change, so we&rsquo;ll save those for the&nbsp;end.
  </>,
];

// Same look as /free-website: dark ink hero, then the light page with an
// editorial list on rules (like the landing page's FAQ).
export default function FreeWebsiteBookedPage() {
  return (
    <>
      {/* Counts the booking for Meta unless the on-page embed already did. */}
      <ScheduleTracker contentName="Website Review" />
      <style>{`html{font-size:90%}`}</style>
      <main className="flex flex-1 flex-col">
        <section className="bg-ink px-6 py-16 sm:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gilt-light motion-safe:animate-fade-up">
              Confirmed
            </p>
            <h1
              className="mt-4 text-balance font-serif text-[2.2rem] font-medium leading-[1.08] text-vellum motion-safe:animate-fade-up sm:text-6xl"
              style={{ animationDelay: "120ms" }}
            >
              You&rsquo;re booked,&nbsp;Father
            </h1>
            <p
              className="mx-auto mt-5 max-w-2xl text-balance text-lg text-vellum/80 motion-safe:animate-fade-up sm:text-xl"
              style={{ animationDelay: "240ms" }}
            >
              The invitation is on its way. Your new website will arrive in
              your inbox before we&nbsp;meet.
            </p>
          </div>
        </section>

        <section className="px-6 py-16 sm:py-24">
          <div className="mx-auto max-w-2xl">
            <h2 className="text-center font-serif text-4xl font-medium leading-[1.08] text-balance sm:text-5xl">
              Before we&nbsp;meet
            </h2>
            <ol className="mt-10 border-t-2 border-ink">
              {NOTES.map((note, i) => (
                <li key={i} className="flex gap-5 border-b border-ink/15 py-6 sm:gap-7">
                  <span className="w-6 shrink-0 font-serif text-3xl leading-none text-gilt" aria-hidden="true">
                    {i + 1}
                  </span>
                  <p className="text-pretty text-lg leading-relaxed text-ink/80">{note}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
    </>
  );
}
