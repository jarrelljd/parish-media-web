import type { Metadata } from "next";
import Image from "next/image";
import Scorecard from "@/components/Scorecard";
import { AREA_IDS, AREA_TITLES } from "@/lib/scorecardLetter";
import sampleLetter from "../../../public/images/scorecard/sample-letter.png";

export const metadata: Metadata = {
  title: "Parish Invitation Scorecard | Parish Media Company",
  description:
    "Why do the same few parishioners sign up for everything? Take the free Parish Invitation Scorecard and get a letter with your score, what’s working, what’s missing, and where to start.",
};

export default function ScorecardPage() {
  return (
    <main className="group flex flex-1 flex-col">
      {/* Hero matches /parish: dark band, with the quiz card sitting on the
          seam between the dark band and the light page. */}
      <section className="pb-20 sm:pb-28">
        <div className="bg-ink px-6 pt-10 sm:pt-16 print:hidden">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="text-balance font-serif text-[2rem] font-medium leading-[1.1] text-vellum motion-safe:animate-fade-up sm:text-[3.25rem]">
              <span className="block">Catholic Pastors:</span> Why Do the Same
              Few Parishioners Sign Up for Everything?
            </h1>
            <p
              className="mx-auto mt-5 max-w-2xl text-balance text-lg leading-relaxed text-vellum/80 motion-safe:animate-fade-up"
              style={{ animationDelay: "240ms" }}
            >
              Answer a few questions about your parish&rsquo;s outreach and
              engagement. We&rsquo;ll review your social media and website, and
              email you a letter showing where you stand and what to&nbsp;fix.
            </p>
            <p
              className="mt-4 text-lg font-semibold text-gilt-light motion-safe:animate-fade-up"
              style={{ animationDelay: "360ms" }}
            >
              Free. Takes about 3&nbsp;minutes.
            </p>
          </div>
        </div>
        <div className="bg-linear-to-b from-ink from-[12rem] to-transparent to-[12rem] px-4 print:bg-none pt-8 sm:px-6 sm:pt-10">
          <div className="mx-auto max-w-2xl">
            <Scorecard />
          </div>
        </div>
      </section>

      {/* What they get. Hidden once they have their score, so nothing
          competes with the opt-in form. */}
      <section className="bg-vellum-deep px-6 py-14 group-has-[[data-phase=results]]:hidden sm:py-24 print:hidden">
        <h2 className="mx-auto max-w-3xl text-balance text-center font-serif text-[1.7rem] font-medium leading-tight tracking-tight text-ink sm:text-[2.6rem]">
          Here&rsquo;s what your letter will look&nbsp;like
        </h2>
        <div className="mx-auto mt-7 w-fit max-w-full">
          <p className="text-balance text-lg text-ink/75">It covers the 5 key parts of engagement:</p>
          <ol className="mt-3 list-decimal space-y-1.5 pl-6 text-lg font-semibold text-lapis">
            {AREA_IDS.map((id) => (
              <li key={id} className="text-balance">{AREA_TITLES[id]}</li>
            ))}
          </ol>
        </div>
        {/* Page 1 only, faded at the bottom so it reads as a preview. */}
        <figure className="mx-auto mt-10 max-w-lg">
          <figcaption className="mb-3 text-center font-semibold text-ink/75">Preview: page 1 of&nbsp;2</figcaption>
          <div className="aspect-[1105/1200] overflow-hidden mask-b-from-70% mask-b-to-100%">
            <Image
              src={sampleLetter}
              alt="Preview of the first page of a sample scorecard letter, with a score of 48 out of 100 and feedback on posting, ads, and flyers"
              sizes="(min-width: 640px) 512px, 90vw"
              className="h-auto w-full border border-ink/15"
            />
          </div>
          <p className="mt-2 text-center text-sm text-ink/65">Sample for a made-up&nbsp;parish</p>
        </figure>
      </section>
    </main>
  );
}
