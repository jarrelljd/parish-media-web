import type { Metadata } from "next";
import ScorecardPreview from "@/components/ScorecardPreview";

export const metadata: Metadata = {
  title: "Scorecard Preview | Parish Media Company",
  // Internal testing page; never meant to be found through search.
  robots: { index: false, follow: false },
};

export default function ScorecardPreviewPage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="bg-linear-to-b from-ink from-[12rem] to-transparent to-[12rem] px-4 pb-20 pt-10 sm:px-6 sm:pt-12">
        <div className="mx-auto max-w-2xl">
          <ScorecardPreview />
        </div>
      </section>
    </main>
  );
}
