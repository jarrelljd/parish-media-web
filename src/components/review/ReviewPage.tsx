import type { Proposal, Review } from "@/data/reviews";
import { Check, X } from "lucide-react";
import PrintButton from "./PrintButton";

/*
  A short report that prints to two pages: numbered sections, each opened by a
  single rule (the only dividers on the page), large type, and two small charts.
  Only what a finance committee needs to decide: results, plan, cost, next steps.
*/

const fmt = (n: number) => n.toLocaleString("en-US");

const DAYS_PER_MONTH = 30.44;

function Section({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mt-16 scroll-mt-6 print:mt-8">
      <h2 className="flex items-baseline gap-3 border-t border-ink pt-4 font-serif text-3xl font-medium text-ink break-after-avoid">
        <span className="text-xl text-gold-deep tabular-nums">{n}</span>
        {title}
      </h2>
      <div className="mt-6 print:mt-5">{children}</div>
    </section>
  );
}

function Block({ title, children, className = "" }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`break-inside-avoid ${className}`}>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <div className="mt-3">{children}</div>
    </div>
  );
}

/* ───────────── Charts ───────────── */

/** New followers per month in each stretch, so stretches of different lengths compare fairly. */
function FollowersChart({ r }: { r: Review }) {
  const bars = r.followers.bars.map((b) => ({ ...b, perMonth: Math.round((b.value / b.days) * DAYS_PER_MONTH) }));
  const max = Math.max(...bars.map((b) => b.perMonth));
  const W = 360;
  const top = 26;
  const base = 120;
  const colW = 68;
  const gap = (W - bars.length * colW) / (bars.length + 1);
  return (
    <svg
      viewBox={`0 0 ${W} 162`}
      className="w-full"
      role="img"
      aria-label={`New Facebook followers per month: ${bars.map((b) => `${b.label}, ${b.perMonth}`).join("; ")}`}
    >
      {bars.map((b, i) => {
        const x = gap + i * (colW + gap);
        const h = Math.max((b.perMonth / max) * (base - top), 2);
        const cx = x + colW / 2;
        return (
          <g key={b.label}>
            <rect x={x} y={base - h} width={colW} height={h} className={b.highlight ? "fill-lapis" : "fill-ink/20"} />
            <text
              x={cx}
              y={base - h - 8}
              textAnchor="middle"
              className={`font-sans text-[15px] font-semibold ${b.highlight ? "fill-lapis" : "fill-ink/70"}`}
            >
              {b.approx ? "~" : ""}
              {b.perMonth}
            </text>
            <text x={cx} y={base + 19} textAnchor="middle" className="fill-ink font-sans text-[13px]">
              {b.label}
            </text>
            <text x={cx} y={base + 35} textAnchor="middle" className="fill-ink/55 font-sans text-[12px]">
              {b.sub}
            </text>
          </g>
        );
      })}
      <line x1={0} x2={W} y1={base} y2={base} className="stroke-ink/40" strokeWidth={1} />
    </svg>
  );
}

/* ───────────── Results ───────────── */

function Results({ r, voices }: { r: Review; voices?: string[] }) {
  return (
    <>
      <p className="text-base text-ink/60">{r.period}</p>
      <dl className="mt-4 grid grid-cols-3 gap-6">
        {r.highlights.map((h) => (
          <div key={h.label}>
            <dt className="sr-only">{h.label}</dt>
            <dd className="font-serif text-5xl font-medium text-lapis tabular-nums sm:text-6xl">
              {h.prefix}
              {fmt(h.value)}
              {h.suffix}
            </dd>
            <dd className="mt-1 text-pretty text-base text-ink/75">{h.label}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 grid items-center gap-10 md:grid-cols-2 print:mt-6 print:grid-cols-2 print:gap-10">
        <Block title="New Facebook followers per month">
          <FollowersChart r={r} />
          <p className="mt-1 text-pretty text-sm text-ink/65">
            Instagram: {fmt(r.followers.instagram.before)} → {fmt(r.followers.instagram.after)} followers in 90 days.
          </p>
        </Block>
        {voices?.[0] && (
          <figure className="break-inside-avoid">
            <span aria-hidden="true" className="block font-serif text-7xl leading-[0.6] text-gilt">
              &ldquo;
            </span>
            <blockquote className="mt-2 text-pretty font-serif text-3xl leading-snug text-ink print:text-2xl">{voices[0]}</blockquote>
          </figure>
        )}
      </div>
    </>
  );
}

function Notes({ notes }: { notes: string[] }) {
  return (
    <footer className="mt-10 text-xs leading-relaxed text-ink/50 print:mt-3 print:text-[9px]">
      {notes.map((n) => (
        <p key={n} className="text-pretty">
          {n}
        </p>
      ))}
    </footer>
  );
}

/* ───────────── Page ───────────── */

export default function ReviewPage({ r }: { r: Review }) {
  const p = r.proposal;
  return (
    <main className="flex-1 bg-vellum print:bg-white">
      <style>{`@media print { html { font-size: 12.5px; } body { background: #fff !important; } @page { size: letter; margin: 0.55in; } }`}</style>
      <div className="mx-auto max-w-4xl px-6 pt-8 pb-16 sm:px-8 print:max-w-none print:p-0">
        {/* Letterhead */}
        <div className="flex items-center justify-between gap-4">
          <p className="font-serif text-xl font-medium text-ink">Parish Media Company</p>
          <div className="flex items-center gap-4 text-base text-ink/55">
            <span>{p ? `Proposal · ${p.date}` : r.season}</span>
            {!p && <PrintButton />}
          </div>
        </div>

        {p ? (
          <ProposalBody r={r} p={p} />
        ) : (
          <>
            <header className="pt-10">
              <p className="text-base text-ink/60">Prepared for {r.preparedFor}</p>
              <h1 className="mt-2 text-balance font-serif text-4xl font-medium text-ink sm:text-5xl">{r.headline}</h1>
            </header>
            <Section id="results" n={1} title="Results">
              <Results r={r} />
            </Section>
            <Notes notes={r.notes} />
          </>
        )}
      </div>
    </main>
  );
}

function ProposalBody({ r, p }: { r: Review; p: Proposal }) {
  return (
    <>
      <header className="pt-10 print:pt-4">
        <h1 className="text-balance font-serif text-5xl leading-tight font-medium text-ink">{p.title}</h1>
        <p className="mt-2 text-base text-ink/60">Prepared for {p.preparedFor}</p>
        <p className="mt-5 max-w-3xl text-pretty text-xl text-ink/85">{p.intro}</p>
        <div className="mt-6 print:hidden">
          <PrintButton href={p.pdf} label="Download the proposal (PDF)" solid />
        </div>
      </header>

      <Section id="pilot" n={1} title="What the pilot did">
        <Results r={r} voices={p.voices.items} />
        <Notes notes={r.notes} />
      </Section>

      <Section id="plan" n={2} title="The plan for 2027">
        <div className="-mx-6 bg-ink/[0.045] px-6 py-6 break-inside-avoid sm:mx-0 print:mx-0 print:bg-ink/[0.045] print:py-4">
          <p className="text-sm font-semibold tracking-wide text-gold-deep uppercase">New in 2027</p>
          <div className="mt-3 grid gap-x-10 gap-y-5 sm:grid-cols-2 print:grid-cols-2">
            {p.plan
              .filter((x) => x.label === "New")
              .map((x) => (
                <div key={x.title}>
                  <p className="font-serif text-2xl font-medium text-ink">{x.title}</p>
                  <p className="mt-1 text-pretty text-base text-ink/75">{x.body}</p>
                </div>
              ))}
          </div>
        </div>
        <div className="mt-6 grid gap-x-10 gap-y-5 px-0 break-inside-avoid sm:grid-cols-2 sm:px-6 print:mt-4 print:grid-cols-2 print:px-6">
          {p.plan
            .filter((x) => x.label !== "New")
            .map((x) => (
              <div key={x.title}>
                <p className="text-sm font-semibold tracking-wide text-ink/50 uppercase">{x.label}</p>
                <p className="mt-1 font-serif text-xl font-medium text-ink">{x.title}</p>
                <p className="mt-1 text-pretty text-base text-ink/75">{x.body}</p>
              </div>
            ))}
        </div>
      </Section>

      <div className="print:break-before-page" />
      <Section id="investment" n={3} title="Investment">
        <div className="grid grid-cols-2 gap-8 break-inside-avoid">
          {[
            { k: "Paid in full", v: p.investment.total, d: p.investment.billing },
            { k: "Paid monthly", v: p.investment.monthly, d: p.investment.monthlyNote },
          ].map((x) => (
            <div key={x.k}>
              <p className="text-base text-ink/60">{x.k}</p>
              <p className="mt-1 font-serif text-5xl font-medium text-ink">{x.v}</p>
              <p className="mt-1 text-base text-ink/60">{x.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-8 text-pretty text-xl text-ink">
          <span className="font-semibold text-lapis">{p.payback.examples[1].value}</span> {p.payback.examples[1].label} would cover the full
          cost.
        </p>
        <p className="mt-2 text-sm text-ink/60">{p.investment.terms[0]}</p>
      </Section>

      <Section id="compare" n={4} title={p.compare.title}>
        <div className="break-inside-avoid">
          <div className="grid grid-cols-[1fr_1.4fr_1.4fr] gap-x-4 pb-3 text-lg font-semibold">
            <span />
            <span className="text-lapis">{p.compare.us}</span>
            <span className="text-ink/60">{p.compare.them}</span>
          </div>
          {p.compare.rows.map((row, i) => (
            <div
              key={row.label}
              className={`grid grid-cols-[1fr_1.4fr_1.4fr] items-start gap-x-4 px-3 py-3 -mx-3 text-base print:py-2 ${i % 2 === 0 ? "bg-ink/[0.04]" : ""}`}
            >
              <span className="text-ink/60">{row.label}</span>
              <Cell ok={row.usOk} text={row.us} strong />
              <Cell ok={row.themOk} text={row.them} />
            </div>
          ))}
        </div>
      </Section>

      <Section id="next-steps" n={5} title="Next steps">
        <ol className="grid gap-6 sm:grid-cols-4 print:grid-cols-4">
          {p.nextSteps.map((s) => (
            <li key={s.title} className="text-base">
              <p className="font-semibold text-gold-deep">{s.when}</p>
              <p className="mt-1 text-pretty text-ink">{s.title}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-pretty text-lg text-ink/85">
          {p.continuity} Questions? Call or text {p.contact.name.split(" ")[0]} at{" "}
          <a
            href={`tel:${p.contact.phone.replace(/\D/g, "")}`}
            className="font-semibold text-lapis underline underline-offset-4"
          >
            {p.contact.phone}
          </a>
          .
        </p>
        <div className="mt-6 print:hidden">
          <PrintButton href={p.pdf} label="Download the proposal (PDF)" solid />
        </div>
      </Section>
    </>
  );
}

function Cell({ ok, text, strong = false }: { ok: boolean; text: string; strong?: boolean }) {
  return (
    <span className="flex items-start gap-2">
      {ok ? (
        <Check aria-label="Yes" className="mt-0.5 h-5 w-5 shrink-0 text-lapis" strokeWidth={3} />
      ) : (
        <X aria-label="No" className="mt-0.5 h-5 w-5 shrink-0 text-ink/35" strokeWidth={3} />
      )}
      <span className={`text-pretty ${strong ? "font-semibold text-ink" : "text-ink/60"}`}>{text}</span>
    </span>
  );
}
