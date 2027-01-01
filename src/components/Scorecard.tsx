"use client";

import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  getScorecardPopulation,
  submitScorecardOptIn,
  type ScorecardOptInState,
} from "@/app/actions";
import { buttonArrow, buttonClass } from "@/components/buttonStyles";
import SendingOverlay from "@/components/SendingOverlay";
import FormConsent from "@/components/FormConsent";
import {
  SCORECARD_RESULT_KEY,
  ScoreHero,
  type StoredScorecardResult,
} from "@/components/ScorecardParts";
import { trackLead, trackScorecardComplete } from "@/lib/pixel";
import {
  buildReport,
  titleCase,
  type FollowerCount,
  type ScorecardAnswers,
  type ScorecardReport,
} from "@/lib/scorecard";
import { PAGE_QUESTION_IDS, US_STATES, questions, type Question } from "@/data/scorecard";
import { checkParishLookup, retryLookupWithEmail, startParishLookup } from "@/app/scorecardLookup";
import { NO_QUALIFYING_ROLE, freeGuideRoles } from "@/data/freeGuideRoles";

type Draft = Partial<ScorecardAnswers>;
type Phase = "quiz" | "lookup" | "calculating" | "results";

// How long the quiz waits on the parish lookup before asking the page
// questions itself.
const LOOKUP_WAIT_MS = 45_000;
const PASTOR_ROLE = "Pastor";
const isPageQuestion = (id: string) => (PAGE_QUESTION_IDS as readonly string[]).includes(id);

const inputClass =
  "w-full rounded-xl border border-navy/15 bg-offwhite px-4 py-3 text-navy outline-none transition-colors focus:border-navy/50 focus:bg-white focus:ring-2 focus:ring-gold/30";

const digitsOnly = (s: string) => s.replace(/\D/g, "").slice(0, 8);
const withCommas = (s: string) => (s ? Number(s).toLocaleString("en-US") : "");

// Polls the parish lookup until it finishes, fails, or LOOKUP_WAIT_MS runs
// out. Reads the live ref so an id that arrives late is still picked up.
async function waitForLookup(ref: { id: string | null; settled: boolean }) {
  const deadline = Date.now() + LOOKUP_WAIT_MS;
  while (Date.now() < deadline && !ref.settled) {
    if (ref.id) {
      const r = await checkParishLookup(ref.id).catch(() => ({ status: "failed" as const }));
      if (r.status === "failed") return null;
      if (r.status === "done") return r;
    }
    await new Promise((res) => setTimeout(res, 2000));
  }
  return null;
}

// Skips questions the parish lookup already answered, and the engagement
// question when the parish has neither account.
function visibleQuestions(d: Draft, answered: ReadonlySet<string> = new Set()): Question[] {
  const noAccounts = d.fbFollowers === "none" && d.igFollowers === "none";
  return questions.filter((q) => !answered.has(q.id) && !(noAccounts && q.id === "engagement"));
}

export default function Scorecard() {
  const [phase, setPhase] = useState<Phase>("quiz");
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>({});
  const [report, setReport] = useState<ScorecardReport | null>(null);
  const [answers, setAnswers] = useState<ScorecardAnswers | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  // Page questions the parish lookup answered, so they're skipped.
  const [answered, setAnswered] = useState<ReadonlySet<string>>(new Set());
  // "settled" once we've used (or given up on) the lookup result.
  const lookup = useRef<{ id: string | null; settled: boolean; started: string }>({ id: null, settled: false, started: "" });
  const [lookupNote, setLookupNote] = useState<string | null>(null);

  const visible = visibleQuestions(draft, answered);
  const q = visible[Math.min(step, visible.length - 1)];

  function keepCardInView() {
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) cardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function finish(d: Draft) {
    const full: ScorecardAnswers = {
      ...(d as ScorecardAnswers),
      lookupId: lookup.current.id ?? d.lookupId,
      engagement: d.engagement ?? "unsure",
    };
    setAnswers(full);
    setPhase("calculating");
    keepCardInView();
    const [population] = await Promise.all([
      getScorecardPopulation(full.city, full.state).catch(() => null),
      new Promise((r) => setTimeout(r, 1400)),
    ]);
    setReport(buildReport(full, population));
    setPhase("results");
  }

  // Starts the parish lookup once we know the name and city. A changed
  // name or city (they went back) starts a fresh one.
  function startLookup(d: Draft) {
    if (!d.parish || !d.city || !d.state) return;
    const key = `${d.parish}|${d.city}|${d.state}`;
    if (lookup.current.started === key) return;
    lookup.current = { id: null, settled: false, started: key };
    startParishLookup(d.parish, d.city, d.state)
      .then(({ id }) => {
        if (lookup.current.started !== key) return;
        lookup.current.id = id;
        // No lookup (limits hit or no keys): ask the page questions as usual.
        if (!id) lookup.current.settled = true;
      })
      .catch(() => {
        if (lookup.current.started === key) lookup.current.settled = true;
      });
  }

  // Before the first page question: wait for the lookup, fill in what it
  // found, and skip those questions.
  async function applyLookup(d: Draft, fromId: string) {
    setPhase("lookup");
    keepCardInView();
    const result = await waitForLookup(lookup.current);
    const filled: Draft = result?.derived ?? {};
    const found = result?.found ?? null;
    lookup.current.settled = true;

    const merged: Draft = { ...d, ...filled, lookupId: lookup.current.id ?? undefined };
    // "site" and "flyersSeen" (our own checks) aren't questions, so they never count as skipped.
    const skip = new Set(Object.keys(filled).filter((k) => k !== "site" && k !== "flyersSeen"));
    setDraft(merged);
    setAnswered(skip);

    if (found && skip.size > 0) {
      const where = [found.facebook && "Facebook", found.instagram && "Instagram"].filter(Boolean).join(" and ");
      setLookupNote(
        `We found ${merged.parish ?? "your parish"} on ${where} and looked at your recent posts, so we’ll skip a few questions.`,
      );
      await new Promise((res) => setTimeout(res, 4000));
    }

    const list = visibleQuestions(merged, skip);
    const idx = list.findIndex((x) => x.id === fromId);
    if (idx >= list.length - 1) {
      void finish(merged);
    } else {
      setStep(idx + 1);
      setPhase("quiz");
      keepCardInView();
    }
  }

  function next(update: Draft = {}) {
    const d = { ...draft, ...update };
    if (update.parish !== undefined || update.city !== undefined) startLookup(d);
    setDraft(d);
    const list = visibleQuestions(d, answered);
    const idx = list.findIndex((x) => x.id === q.id);
    const upcoming = list[idx + 1];
    const waitForLookup =
      upcoming && isPageQuestion(upcoming.id) && !isPageQuestion(q.id) && lookup.current.started !== "" && !lookup.current.settled;
    if (waitForLookup) {
      void applyLookup(d, q.id);
    } else if (idx >= list.length - 1) {
      void finish(d);
    } else {
      setStep(idx + 1);
      keepCardInView();
    }
  }

  function back() {
    setStep((s) => Math.max(0, s - 1));
  }

  return (
    <div ref={cardRef} data-phase={phase} className="scroll-mt-24">
      {phase === "quiz" && (
        <QuizCard
          key={q.id}
          q={q}
          index={visible.findIndex((x) => x.id === q.id)}
          total={visible.length}
          draft={draft}
          onNext={next}
          onBack={back}
        />
      )}

      {phase === "lookup" && (
        <div className="flex flex-col items-center rounded-3xl bg-white px-8 py-20 text-center shadow-2xl shadow-ink/15 ring-1 ring-ink/5">
          {lookupNote ? (
            <p className="max-w-md text-pretty font-serif text-xl leading-snug text-navy" role="status">
              {lookupNote}
            </p>
          ) : (
            <>
              <span
                className="h-10 w-10 animate-spin rounded-full border-[3px] border-navy/15 border-t-gold motion-reduce:animate-none"
                aria-hidden="true"
              />
              <p className="mt-6 text-balance font-serif text-2xl text-navy" role="status">
                Looking up {draft.parish ?? "your parish"} online&hellip;
              </p>
              <p className="mt-2 text-pretty text-sm text-navy/60">
                Finding your Facebook and Instagram and reading your recent&nbsp;posts.
              </p>
            </>
          )}
        </div>
      )}

      {phase === "calculating" && (
        <div className="flex flex-col items-center rounded-3xl bg-white px-8 py-20 text-center shadow-2xl shadow-ink/15 ring-1 ring-ink/5">
          <span
            className="h-10 w-10 animate-spin rounded-full border-[3px] border-navy/15 border-t-gold motion-reduce:animate-none"
            aria-hidden="true"
          />
          <p className="mt-6 font-serif text-2xl text-navy" role="status">
            Scoring your parish&hellip;
          </p>
        </div>
      )}

      {phase === "results" && report && answers && (
        <Results report={report} answers={answers} />
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// One question per screen
// ---------------------------------------------------------------------------

function QuizCard({
  q,
  index,
  total,
  draft,
  onNext,
  onBack,
}: {
  q: Question;
  index: number;
  total: number;
  draft: Draft;
  onNext: (update?: Draft) => void;
  onBack: () => void;
}) {
  const [parish, setParish] = useState(draft.parish ?? "");
  const [city, setCity] = useState(draft.city ?? "");
  const [state, setState] = useState(draft.state ?? "");
  const initialNumber =
    q.id === "attendance"
      ? draft.attendance
      : q.kind === "count"
        ? draft[q.id]
        : undefined;
  const [num, setNum] = useState(typeof initialNumber === "number" ? String(initialNumber) : "");
  const firstInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Desktop only: on phones this would pop the keyboard open on every step.
    if (window.matchMedia("(pointer: fine)").matches) firstInput.current?.focus();
  }, []);

  const progress = Math.round((index / total) * 100);
  const selected =
    q.kind === "choice" ? (draft[q.id as keyof Draft] as string | undefined) : undefined;
  const countValue = q.kind === "count" ? (draft[q.id] as FollowerCount | undefined) : undefined;

  function submitText(e: React.FormEvent) {
    e.preventDefault();
    if (q.kind === "location") {
      if (parish.trim() && city.trim() && state)
        onNext({ parish: parish.trim().replace(/\s+/g, " "), city: titleCase(city.trim()), state });
    } else if (q.kind === "attendance") {
      if (Number(num) >= 1) onNext({ attendance: Number(num) });
    } else if (q.kind === "count") {
      if (num !== "") onNext({ [q.id]: Number(num) });
    }
  }

  const canContinue =
    q.kind === "location"
      ? parish.trim() !== "" && city.trim() !== "" && state !== ""
      : q.kind === "attendance"
        ? Number(num) >= 1
        : num !== "";

  return (
    <div className="rounded-3xl bg-white p-6 shadow-2xl shadow-ink/15 ring-1 ring-ink/5 sm:p-10">
      <div className="flex items-center justify-between text-sm font-semibold text-navy/55">
        <span>
          Question {index + 1} of {total}
        </span>
        {index > 0 && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 font-medium text-navy/60 hover:text-navy"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back
          </button>
        )}
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-navy/10" aria-hidden="true">
        <div
          className="h-full rounded-full bg-gold transition-all duration-500 motion-reduce:transition-none"
          style={{ width: `${Math.max(progress, 3)}%` }}
        />
      </div>

      <h2 className="mt-8 text-balance font-serif text-2xl font-medium leading-snug tracking-tight text-navy sm:text-3xl">
        {q.question}
      </h2>
      {q.hint && <p className="mt-2 text-pretty text-sm text-navy/60">{q.hint}</p>}

      {q.kind === "choice" ? (
        <div className="mt-6 grid gap-2.5" role="radiogroup" aria-label={q.question}>
          {q.choices.map((c) => {
            const on = selected === c.value;
            return (
              <button
                key={c.value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onNext({ [q.id]: c.value })}
                className={`flex items-center gap-3 rounded-xl border px-4 py-3.5 text-left text-base transition-colors ${
                  on
                    ? "border-navy bg-navy text-offwhite"
                    : "border-navy/15 bg-offwhite text-navy hover:border-navy/40 hover:bg-white"
                }`}
              >
                <span
                  className={`h-4 w-4 shrink-0 rounded-full border-2 ${
                    on ? "border-gold bg-gold" : "border-navy/30"
                  }`}
                  aria-hidden="true"
                />
                {c.label}
              </button>
            );
          })}
        </div>
      ) : (
        <form onSubmit={submitText} className="mt-6 space-y-4">
          {q.kind === "location" && (
            <div>
              <label htmlFor="sc-parish" className="block text-sm font-medium text-navy">
                Parish name
              </label>
              <input
                ref={firstInput}
                id="sc-parish"
                type="text"
                autoComplete="organization"
                placeholder="St. Mary Parish"
                value={parish}
                onChange={(e) => setParish(e.target.value)}
                className={`mt-2 ${inputClass}`}
              />
            </div>
          )}
          {q.kind === "location" && (
            <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
              <div>
                <label htmlFor="sc-city" className="block text-sm font-medium text-navy">
                  City
                </label>
                <input
                  id="sc-city"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="Reno"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className={`mt-2 ${inputClass}`}
                />
              </div>
              <div>
                <label htmlFor="sc-state" className="block text-sm font-medium text-navy">
                  State
                </label>
                <select
                  id="sc-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className={`mt-2 ${inputClass} ${state === "" ? "text-navy/50" : ""}`}
                >
                  <option value="" disabled>
                    Select
                  </option>
                  {US_STATES.map(([abbr, name]) => (
                    <option key={abbr} value={abbr}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {(q.kind === "attendance" || q.kind === "count") && (
            <div>
              <label htmlFor="sc-num" className="sr-only">
                {q.question}
              </label>
              <input
                ref={firstInput}
                id="sc-num"
                type="text"
                inputMode="numeric"
                placeholder={q.kind === "attendance" ? "e.g. 1,200" : "e.g. 850"}
                value={withCommas(num)}
                onChange={(e) => setNum(digitsOnly(e.target.value))}
                className={inputClass}
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!canContinue}
            className={buttonClass("primary", "w-full disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0")}
          >
            Continue
            <ArrowRight className={buttonArrow} aria-hidden="true" />
          </button>

          {q.kind === "count" && (
            <div className="flex flex-col gap-2 pt-1 sm:flex-row">
              {q.fallbacks.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => onNext({ [q.id]: f.value })}
                  className={`flex-1 rounded-xl border px-4 py-3 text-sm transition-colors ${
                    countValue === f.value
                      ? "border-navy bg-navy text-offwhite"
                      : "border-navy/15 text-navy/70 hover:border-navy/40 hover:text-navy"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          )}
        </form>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Results: free score view → "where should we send your report?" → summary
// page (/scorecard/summary). The full report itself goes out by email.
// ---------------------------------------------------------------------------

export function Results({ report, answers }: { report: ScorecardReport; answers: ScorecardAnswers }) {
  // Bring the results to the top of the screen so the score and the start
  // of the opt-in form are in view.
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    rootRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div ref={rootRef} className="scroll-mt-24 space-y-5">
      {/* Just the score and why, then the opt-in (Joe, 2026-11-16). The
          problems and details live in the letter. */}
      <ScoreHero report={report} compact />

      <div className="rounded-3xl bg-white p-5 shadow-2xl shadow-ink/15 ring-1 ring-ink/5 sm:p-8">
        <OptInForm answers={answers} population={report.population} />
      </div>
    </div>
  );
}

const initialOptIn: ScorecardOptInState = { status: "idle" };

function OptInForm({
  answers,
  population,
}: {
  answers: ScorecardAnswers;
  population: number | null;
}) {
  const [state, formAction, pending] = useActionState(submitScorecardOptIn, initialOptIn);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState(answers.parish ?? "");
  const [confirmed, setConfirmed] = useState(false);
  const [pastorName, setPastorName] = useState("");
  const [pastorEmail, setPastorEmail] = useState("");
  const ineligible = role === NO_QUALIFYING_ROLE;
  // Anyone but the pastor vouches that he's on board, then tells us how to
  // reach him: his copy of the report goes to him too (same idea as the
  // free website form).
  const needsPastor = role !== "" && role !== PASTOR_ROLE && !ineligible;
  const answersJson = useMemo(() => JSON.stringify(answers), [answers]);
  const done = state.status === "success";
  // Fades the sending screen out just before we leave for the summary page.
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (state.status !== "success") return;
    // Browser half of the Lead; the server sent the same eventId to the
    // Conversions API. The server only returns an eventId for pastors, so
    // other roles never fire a Lead. A tracking failure must never block the
    // redirect.
    try {
      trackScorecardComplete(role, state.completeEventId);
    } catch (err) {
      console.error("Failed to fire Meta Pixel ScorecardComplete:", err);
    }
    if (state.eventId) {
      try {
        trackLead("Social Media Scorecard", state.eventId);
      } catch (err) {
        console.error("Failed to fire Meta Pixel Lead (scorecard):", err);
      }
    }
    // Lets the summary page show their results. Kept out of the URL so
    // name/email never reach analytics or the pixel.
    try {
      const result: StoredScorecardResult = {
        answers,
        population,
        name: name.trim(),
        email: email.trim(),
        organization: organization.trim(),
        role,
        pdfUrl: state.pdfUrl,
      };
      sessionStorage.setItem(SCORECARD_RESULT_KEY, JSON.stringify(result));
    } catch {
      // Storage blocked: the summary page falls back to a generic version.
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const fade = setTimeout(() => setLeaving(true), 1400);
    const go = setTimeout(() => {
      window.location.href = "/scorecard/summary";
    }, 1650);
    return () => {
      clearTimeout(fade);
      clearTimeout(go);
      document.body.style.overflow = prevOverflow;
    };
  }, [state.status, state.eventId, state.completeEventId, state.pdfUrl, answers, population, name, email, organization, role]);

  return (
    <>
      {done &&
        createPortal(
          <SendingOverlay leaving={leaving} message={"Sending your report…"} />,
          document.body,
        )}
      <form action={formAction} className="mx-auto max-w-md space-y-4">
        <div className="text-center">
          <h3 className="text-balance font-serif text-2xl font-medium tracking-tight text-navy sm:text-3xl">
            Where Should We Send Your Full Scorecard?
          </h3>
          <p className="mt-2 text-pretty text-sm leading-relaxed text-navy/65">
            Confirm a few details about yourself so we can tailor the report to
            you and your&nbsp;parish.
          </p>
        </div>

        {state.status === "error" && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {state.message}
          </div>
        )}

        <input type="hidden" name="answers" value={answersJson} />

        <Field id="sc-name" label="Full Name">
          <input
            id="sc-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder="John Smith"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field id="sc-email" label="Email">
          <input
            id="sc-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            pattern="^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
            title="Please enter a valid email address (e.g. name@example.com)"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => {
              // A parish email can find the parish's pages when the quiz's
              // lookup couldn't. The server decides whether to try.
              if (answers.lookupId && answers.parish && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
                retryLookupWithEmail(answers.lookupId, email.trim(), answers.parish, answers.city, answers.state).catch(() => {});
              }
            }}
            className={inputClass}
          />
        </Field>
        <Field id="sc-phone" label="Cell Phone">
          <input
            id="sc-phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            pattern="^(?:\D*\d){10,}\D*$"
            title="Please enter a valid phone number (at least 10 digits)"
            placeholder="(555) 123-4567"
            aria-describedby="sc-phone-note"
            className={inputClass}
          />
          <p id="sc-phone-note" className="mt-2 text-sm text-navy/60">
            We&rsquo;ll text or call if we have questions about your&nbsp;scorecard.
          </p>
        </Field>
        <Field id="sc-org" label="Name of Parish">
          <input
            id="sc-org"
            name="organization"
            type="text"
            required
            placeholder="St. Mary Parish"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            className={inputClass}
          />
        </Field>
        <Field id="sc-role" label="Your Role">
          <select
            id="sc-role"
            name="role"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={`${inputClass} ${role === "" ? "text-navy/50" : ""}`}
          >
            <option value="" disabled>
              Select your role
            </option>
            {freeGuideRoles.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
          {ineligible && (
            <p className="mt-3 rounded-lg bg-gold/10 px-4 py-3 text-sm text-navy/80">
              The full scorecard is only for the roles listed&nbsp;above.
            </p>
          )}
        </Field>

        <Reveal open={needsPastor}>
          <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-gold/10 px-4 py-4 text-sm leading-relaxed text-navy">
            <input
              type="checkbox"
              name="pastorConfirmed"
              value="yes"
              required={needsPastor}
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              tabIndex={needsPastor ? 0 : -1}
              className="mt-0.5 h-5 w-5 shrink-0 accent-navy"
            />
            <span>
              Our pastor is on board with this scorecard, and getting more
              people to say yes matters to&nbsp;him.
            </span>
          </label>
        </Reveal>

        <Reveal open={needsPastor && confirmed} className="space-y-4">
          <p className="text-sm leading-relaxed text-navy/70">
            Great. We&rsquo;ll send the scorecard to your pastor and copy you,
            so he knows it came from&nbsp;you.
          </p>
          <Field id="sc-pastor-name" label="Pastor’s Name">
            <input
              id="sc-pastor-name"
              name="pastorName"
              type="text"
              required={needsPastor && confirmed}
              tabIndex={needsPastor && confirmed ? 0 : -1}
              placeholder="Fr. Michael Smith"
              value={pastorName}
              onChange={(e) => setPastorName(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field id="sc-pastor-email" label="Pastor’s Email">
            <input
              id="sc-pastor-email"
              name="pastorEmail"
              type="email"
              required={needsPastor && confirmed}
              tabIndex={needsPastor && confirmed ? 0 : -1}
              pattern="^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
              title="Please enter your pastor's email address"
              placeholder="pastor@yourparish.org"
              value={pastorEmail}
              onChange={(e) => setPastorEmail(e.target.value)}
              className={inputClass}
            />
          </Field>
        </Reveal>

        <button
          type="submit"
          disabled={pending || done || ineligible}
          className={buttonClass(
            "primary",
            `w-full disabled:translate-y-0 ${ineligible ? "disabled:opacity-60" : "disabled:cursor-wait"}`,
          )}
        >
          {pending || done ? (
            <span className="inline-flex items-center justify-center gap-2.5">
              <span
                className="h-4 w-4 animate-spin rounded-full border-2 border-vellum/25 border-t-vellum motion-reduce:animate-none"
                aria-hidden="true"
              />
              Sending&hellip;
            </span>
          ) : (
            <>
              Send Me My Full Scorecard
              <ArrowRight className={buttonArrow} aria-hidden="true" />
            </>
          )}
        </button>
        <FormConsent />
      </form>
    </>
  );
}

// Slides a block open or shut (same animation as the free website form).
function Reveal({ open, className = "", children }: { open: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div
      className={`grid overflow-hidden transition-all duration-500 ease-out motion-reduce:transition-none ${
        open ? "grid-rows-[1fr] opacity-100" : "!mt-0 grid-rows-[0fr] opacity-0"
      }`}
    >
      <div className={`min-h-0 ${className}`}>{children}</div>
    </div>
  );
}

function Field({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-navy">
        {label}
      </label>
      <div className="mt-2">{children}</div>
    </div>
  );
}
