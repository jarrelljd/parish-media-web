"use client";

import { useEffect, useState } from "react";
import type { BandTone, Tier } from "@/data/scorecard";
import { STANDING_LABEL, type ScorecardAnswers, type ScorecardReport } from "@/lib/scorecard";
import { capNote } from "@/lib/scorecardReport";

// Pieces shared by the scorecard quiz (/scorecard) and its summary page
// (/scorecard/summary).

// Set by the opt-in form right before it redirects to /scorecard/summary.
// Kept in sessionStorage (not the URL) so name/email never reach analytics.
export const SCORECARD_RESULT_KEY = "pmc_scorecard_result";

export type StoredScorecardResult = {
  answers: ScorecardAnswers;
  population: number | null;
  name: string;
  email: string;
  organization?: string;
  role?: string;
  // Signed link to their PDF report (for the download button).
  pdfUrl?: string;
};

export const tierBar: Record<Tier, string> = {
  low: "bg-[#b4533c]",
  mid: "bg-gold",
  high: "bg-navy",
};
export const tierText: Record<Tier, string> = {
  low: "text-[#9c4532]",
  mid: "text-gold-deep",
  high: "text-navy",
};
export const tierLabel: Record<Tier, string> = {
  low: "Needs attention",
  mid: "Room to grow",
  high: "Strong",
};

// Band colors on the navy score card (brighter than the PDF's print colors).
export const bandToneOnNavy: Record<BandTone, string> = {
  critical: "#f26b5b",
  atRisk: "#f5934a",
  stalled: "#e8c14a",
  gaps: "#a6d16a",
  thriving: "#4fd68a",
};

export function ScoreRing({
  score,
  color,
  small = false,
}: {
  score: number;
  color: string;
  small?: boolean;
}) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const t = requestAnimationFrame(() => setShown(score));
    return () => cancelAnimationFrame(t);
  }, [score]);
  return (
    <div className={`relative shrink-0 ${small ? "h-24 w-24 sm:h-32 sm:w-32" : "h-40 w-40 sm:h-44 sm:w-44"}`}>
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="currentColor" strokeWidth="9" className="text-vellum/15" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - shown / 100)}
          style={{ color }}
          className="transition-[stroke-dashoffset] duration-[1200ms] ease-out motion-reduce:transition-none"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`font-serif font-medium text-vellum ${small ? "text-3xl sm:text-4xl" : "text-5xl sm:text-6xl"}`}
        >
          {score}
        </span>
        <span
          className={`font-medium text-vellum/60 ${small ? "text-[11px] sm:text-xs" : "text-sm"}`}
        >
          out of 100
        </span>
      </div>
    </div>
  );
}

export function ScoreHero({
  report,
  children,
  compact = false,
}: {
  report: ScorecardReport;
  children?: React.ReactNode;
  // Ring beside the text instead of stacked: keeps the quiz results short
  // so the opt-in form shows without much scrolling.
  compact?: boolean;
}) {
  const tone = bandToneOnNavy[report.band.tone];
  if (compact) {
    return (
      <div className="overflow-hidden rounded-3xl bg-linear-to-br from-lapis to-lapis-deep px-5 py-6 text-vellum shadow-2xl shadow-lapis/30 ring-1 ring-white/5 sm:px-8 sm:py-8">
        <p className="text-sm font-semibold text-gilt-light sm:text-base">
          Your parish invitation score
        </p>
        <div className="mt-4 flex items-center gap-5 sm:gap-7">
          <ScoreRing score={report.score} color={tone} small />
          <div className="min-w-0">
            <h2
              className="text-balance font-serif text-2xl font-medium tracking-tight sm:text-3xl"
              style={{ color: tone }}
            >
              {report.band.label}
            </h2>
            <p className="mt-1.5 text-pretty text-sm leading-relaxed text-vellum/75 sm:text-base">
              {report.band.summary}
            </p>
            <EffortNote report={report} className="mt-2.5 text-sm" />
          </div>
        </div>
        {children}
      </div>
    );
  }
  return (
    <div className="overflow-hidden rounded-3xl bg-linear-to-br from-lapis to-lapis-deep px-6 py-10 text-center text-vellum shadow-2xl shadow-lapis/30 ring-1 ring-white/5 sm:px-12 sm:py-12">
      <p className="text-base font-semibold text-gilt-light">
        Your parish invitation score
      </p>
      <div className="mt-6 flex justify-center">
        <ScoreRing score={report.score} color={tone} />
      </div>
      <h2
        className="mt-6 text-balance font-serif text-3xl font-medium tracking-tight sm:text-4xl"
        style={{ color: tone }}
      >
        {report.band.label}
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-pretty leading-relaxed text-vellum/75">
        {report.band.summary}
      </p>
      <EffortNote report={report} className="mx-auto mt-3 max-w-lg text-sm" />
      {children}
    </div>
  );
}

// Tells a staff member the score isn't a grade on their work (Joe,
// 2026-12-21). It's true because of the caps: without ongoing ads and a Plan
// Your Visit step, no amount of posting gets a parish past 45. Not shown to
// parishes that are already thriving.
function EffortNote({ report, className }: { report: ScorecardReport; className: string }) {
  if (report.band.tone === "thriving") return null;
  return (
    <p className={`text-pretty leading-relaxed text-vellum/60 ${className}`}>
      Most of this score comes from what&rsquo;s in place, not how hard anyone
      is&nbsp;working.
    </p>
  );
}

export function CategoryBars({ report }: { report: ScorecardReport }) {
  const note = capNote(report);
  return (
    <>
    {note && (
      <p className="mb-5 rounded-xl bg-[#b4533c]/10 px-4 py-3 text-pretty text-sm leading-relaxed text-[#7d3424]">
        {note}
      </p>
    )}
    <ul className="space-y-5">
      {report.categories.map((c) => (
        <li key={c.id}>
          <div className="flex items-baseline justify-between gap-3">
            <span className="font-medium text-navy">{c.label}</span>
            <span className="shrink-0 text-sm tabular-nums text-navy/60">
              <span className={`mr-2 text-sm font-semibold ${tierText[c.tier]}`}>
                {c.checked === false ? "Not checked yet" : STANDING_LABEL[c.standing]}
              </span>
              {c.points}/{c.max}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-navy/10">
            <div
              className={`h-full rounded-full ${tierBar[c.tier]}`}
              style={{ width: `${Math.max((c.points / c.max) * 100, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
    </>
  );
}
