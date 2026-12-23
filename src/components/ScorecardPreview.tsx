"use client";

// Hidden testing page for the scorecard (/scorecard/preview): jumps straight
// to the results and opt-in screens with sample answers, so copy and layout
// can be reviewed without clicking through every question.

import { useState } from "react";
import { Results } from "@/components/Scorecard";
import { buildReport, type ScorecardAnswers } from "@/lib/scorecard";

const base = { parish: "St. Mary Parish", city: "Springfield", state: "IL" };

const samples: Record<"low" | "mid" | "high", { label: string; answers: ScorecardAnswers }> = {
  low: {
    label: "Low score",
    answers: {
      ...base,
      attendance: 600,
      fbFollowers: 450,
      igFollowers: "none",
      engagement: "0-5",
      growth: "flat",
      ads: "none",
      frequency: "rarely",
      homilyClips: "no",
      mainContent: "flyers",
      signups: "sameFew",
      signupHow: "office",
      flyerMaker: "word",
      onlineGiving: "none",
      site: { url: "https://stmaryspringfield.org", mobile: false, give: false, signup: false, current: true },
    },
  },
  mid: {
    label: "Middle score",
    answers: {
      ...base,
      attendance: 1200,
      fbFollowers: 1400,
      igFollowers: 300,
      engagement: "21-50",
      growth: "little",
      ads: "boosted",
      frequency: "few",
      homilyClips: "occasionally",
      mainContent: "activity",
      signups: "someNew",
      signupHow: "paper",
      flyerMaker: "ai",
      onlineGiving: "under25",
      site: { url: "https://stmaryspringfield.org", mobile: true, give: false, signup: false, current: true },
    },
  },
  high: {
    label: "High score",
    answers: {
      ...base,
      attendance: 2500,
      fbFollowers: 5200,
      igFollowers: 2100,
      engagement: "100+",
      growth: "fast",
      ads: "250-1000",
      frequency: "daily",
      homilyClips: "regularly",
      mainContent: "value",
      signups: "lotsNew",
      signupHow: "metaForm",
      flyerMaker: "designer",
      onlineGiving: "most",
      site: { url: "https://stmaryspringfield.org", mobile: true, give: true, signup: true, current: true },
    },
  },
};

export default function ScorecardPreview() {
  const [which, setWhich] = useState<keyof typeof samples>("mid");
  const { answers } = samples[which];
  const report = buildReport(answers, 115_000);

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white/95 p-4 text-sm text-navy shadow-lg ring-1 ring-ink/5">
        <p className="font-semibold">Preview only, not linked anywhere.</p>
        <p className="mt-1 text-navy/70">
          Submitting the form here still sends a real report and adds a real
          lead, so use your own details when testing.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(samples) as (keyof typeof samples)[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setWhich(k)}
              className={`rounded-full px-4 py-1.5 font-medium ring-1 ring-navy/15 ${
                which === k ? "bg-navy text-vellum" : "bg-white text-navy hover:bg-offwhite"
              }`}
            >
              {samples[k].label}
            </button>
          ))}
        </div>
      </div>
      {/* key remounts the opt-in form when the sample changes. */}
      <Results key={which} report={report} answers={answers} />
    </div>
  );
}
