import { ArrowDown, ArrowRight } from "lucide-react";
import type { Review } from "@/data/reviews";
import FadeInOnScroll from "@/components/FadeInOnScroll";
import { CountUp, GrowBar } from "./Motion";

const fmt = (n: number) => n.toLocaleString("en-US");

/** 18.87 → "19×", 9.43 → "9.4×", 8.5 → "8.5×" */
function times(a: number, b: number) {
  const r = b / a;
  return `${r >= 10 ? Math.round(r) : Math.round(r * 10) / 10}×`;
}

function SectionHeading({ eyebrow, children }: { eyebrow: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-sm font-semibold tracking-widest text-gold-deep uppercase">{eyebrow}</p>
      <h2 className="mt-3 text-balance font-serif text-3xl font-medium text-ink sm:text-4xl">{children}</h2>
    </div>
  );
}

export default function ReviewPage({ r }: { r: Review }) {
  const followerMax = Math.max(...r.followers.bars.map((b) => b.value));
  const signupMax = Math.max(...r.ads.signups.map((s) => s.count));

  return (
    <main className="flex flex-1 flex-col bg-vellum">
      {/* Opening */}
      <section className="bg-ink px-6 pt-10 pb-16 text-vellum sm:pb-24">
        <p className="mx-auto max-w-5xl font-serif text-lg font-medium">Parish Media Company</p>
        <div className="mx-auto mt-14 max-w-5xl sm:mt-20">
          <p className="font-semibold text-gilt-light">
            {r.season} · Prepared for {r.preparedFor}
          </p>
          <h1 className="mt-4 max-w-4xl text-balance font-serif text-4xl font-medium sm:text-6xl">{r.headline}</h1>
          <p className="mt-6 max-w-2xl text-pretty text-lg text-vellum/80 sm:text-xl">{r.intro}</p>
          <p className="mt-3 text-sm text-vellum/50">{r.period}</p>

          <div className="mt-14 grid gap-6 sm:grid-cols-3">
            {r.highlights.map((h, i) => (
              <FadeInOnScroll key={h.label} delay={i * 150}>
                <div className="border-t border-vellum/20 pt-5">
                  <p className="font-serif text-6xl font-medium text-gilt-light sm:text-7xl">
                    <CountUp value={h.value} prefix={h.prefix} suffix={h.suffix} />
                  </p>
                  <p className="mt-3 text-pretty text-vellum/80">{h.label}</p>
                </div>
              </FadeInOnScroll>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-6">
        {/* Last fall vs this fall */}
        <section className="py-16 sm:py-24">
          <SectionHeading eyebrow="The parish's Facebook page">{r.yearOverYear.title}</SectionHeading>
          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink/70">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-ink/20" /> {r.yearOverYear.lastLabel}
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-lapis" /> {r.yearOverYear.thisLabel}
            </span>
          </div>
          <div className="mt-8 space-y-10">
            {r.yearOverYear.rows.map((row) => (
              <FadeInOnScroll key={row.label}>
                <div className="grid items-center gap-x-8 gap-y-4 sm:grid-cols-[1fr_7rem]">
                  <div>
                    <p className="font-serif text-xl font-medium text-ink">{row.label}</p>
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-3">
                        <div className="h-4 flex-1">
                          <GrowBar pct={(row.last / row.this) * 100} className="bg-ink/20" />
                        </div>
                        <span className="w-24 shrink-0 text-right text-sm text-ink/60 tabular-nums">{fmt(row.last)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="h-4 flex-1">
                          <GrowBar pct={100} className="bg-lapis" delay={200} />
                        </div>
                        <span className="w-24 shrink-0 text-right text-sm font-semibold text-ink tabular-nums">
                          {row.thisApprox ? "about " : ""}
                          {fmt(row.this)}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="font-serif text-5xl font-medium text-lapis sm:text-right">{times(row.last, row.this)}</p>
                </div>
              </FadeInOnScroll>
            ))}
          </div>
        </section>
      </div>

      {/* Followers */}
      <section className="bg-parchment px-6 py-16 sm:py-24">
        <div className="mx-auto max-w-5xl">
          <SectionHeading eyebrow="Followers">{r.followers.title}</SectionHeading>
          <p className="mt-4 max-w-2xl text-pretty text-lg text-ink/75">{r.followers.body}</p>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_18rem]">
            <div className="space-y-6">
              {r.followers.bars.map((b, i) => (
                <FadeInOnScroll key={b.label} delay={i * 120}>
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <p className={`font-semibold ${b.highlight ? "text-ink" : "text-ink/70"}`}>
                        {b.label} <span className="font-normal text-ink/50">· {b.sub}</span>
                      </p>
                      <p className={`font-serif text-2xl font-medium tabular-nums ${b.highlight ? "text-lapis" : "text-ink/60"}`}>
                        {b.approx ? "~" : ""}
                        {fmt(b.value)}
                      </p>
                    </div>
                    <div className="mt-2 h-8 rounded-full bg-white/70">
                      <GrowBar
                        pct={(b.value / followerMax) * 100}
                        className={b.highlight ? "bg-lapis" : "bg-ink/25"}
                        delay={i * 150}
                      />
                    </div>
                  </div>
                </FadeInOnScroll>
              ))}
            </div>

            <FadeInOnScroll delay={300}>
              <div className="rounded-3xl bg-ink p-7 text-vellum">
                <p className="text-sm font-semibold tracking-widest text-gilt-light uppercase">Instagram</p>
                <div className="mt-5 flex items-center gap-4">
                  <p className="font-serif text-4xl font-medium text-vellum/50">{fmt(r.followers.instagram.before)}</p>
                  <ArrowRight aria-hidden="true" className="h-6 w-6 text-gilt-light" />
                  <p className="font-serif text-6xl font-medium text-gilt-light">
                    <CountUp value={r.followers.instagram.after} />
                  </p>
                </div>
                <p className="mt-4 text-pretty text-sm text-vellum/70">{r.followers.instagram.note}</p>
              </div>
            </FadeInOnScroll>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-6">
        {/* Ads */}
        <section className="py-16 sm:py-24">
          <SectionHeading eyebrow="Facebook and Instagram ads">{r.ads.title}</SectionHeading>

          <div className="mt-10 grid items-stretch gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr]">
            {r.ads.funnel.map((step, i) => (
              <div key={step.label} className="contents">
                <FadeInOnScroll delay={i * 200}>
                  <div
                    className={`h-full rounded-3xl p-7 ${
                      i === r.ads.funnel.length - 1 ? "bg-lapis text-white" : "bg-white shadow-sm ring-1 ring-ink/5"
                    }`}
                  >
                    <p
                      className={`font-serif text-5xl font-medium ${
                        i === r.ads.funnel.length - 1 ? "text-gilt-light" : "text-ink"
                      }`}
                    >
                      <CountUp value={step.value} />
                    </p>
                    <p className={`mt-2 text-pretty ${i === r.ads.funnel.length - 1 ? "text-white/85" : "text-ink/70"}`}>
                      {step.label}
                    </p>
                  </div>
                </FadeInOnScroll>
                {i < r.ads.funnel.length - 1 && (
                  <div className="flex items-center justify-center text-gold-deep">
                    <ArrowRight aria-hidden="true" className="hidden h-7 w-7 md:block" />
                    <ArrowDown aria-hidden="true" className="h-6 w-6 md:hidden" />
                  </div>
                )}
              </div>
            ))}
          </div>

          <h3 className="mt-16 font-serif text-2xl font-medium text-ink">Where the sign-ups came from</h3>
          <div className="mt-6 space-y-5">
            {r.ads.signups.map((s, i) => (
              <FadeInOnScroll key={s.label} delay={i * 100}>
                <div className="grid items-center gap-x-6 gap-y-2 sm:grid-cols-[16rem_1fr_6rem]">
                  <p className="font-semibold text-ink">{s.label}</p>
                  <div className="flex h-7 items-center gap-3">
                    <div className="h-full flex-1">
                      <GrowBar pct={(s.count / signupMax) * 100} className="bg-gilt" delay={i * 120} />
                    </div>
                    <span className="w-8 shrink-0 font-serif text-xl font-medium text-ink tabular-nums">{s.count}</span>
                  </div>
                  <p className="text-sm text-ink/60 sm:text-right">${s.costEach} each</p>
                </div>
              </FadeInOnScroll>
            ))}
          </div>
        </section>
      </div>

      {/* What we learned */}
      <section className="bg-ink px-6 py-16 text-vellum sm:py-24">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold tracking-widest text-gilt-light uppercase">What we learned</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {r.learned.map((l, i) => (
              <FadeInOnScroll key={l.title} delay={i * 150}>
                <div className="h-full rounded-3xl bg-vellum/5 p-8 ring-1 ring-vellum/10">
                  <h3 className="font-serif text-2xl font-medium">{l.title}</h3>
                  <p className="mt-3 text-pretty text-vellum/75">{l.body}</p>
                  {l.compare && (
                    <div className="mt-6">
                      <p className="text-sm text-vellum/60">{l.compareUnit}</p>
                      <div className="mt-3 space-y-3">
                        {l.compare.map((c, j) => {
                          const max = Math.max(...l.compare!.map((x) => x.value));
                          return (
                            <div key={c.label} className="flex items-center gap-3">
                              <span className="w-20 shrink-0 text-sm text-vellum/80">{c.label}</span>
                              <div className="h-5 flex-1">
                                <GrowBar
                                  pct={(c.value / max) * 100}
                                  className={c.highlight ? "bg-gilt-light" : "bg-vellum/30"}
                                  delay={j * 200}
                                />
                              </div>
                              <span
                                className={`w-12 shrink-0 text-right font-serif text-xl tabular-nums ${
                                  c.highlight ? "text-gilt-light" : "text-vellum/70"
                                }`}
                              >
                                ${c.value}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </FadeInOnScroll>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-5xl px-6">
        {/* Next */}
        <section className="py-16 sm:py-24">
          <SectionHeading eyebrow="Looking ahead">What comes next</SectionHeading>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {r.next.map((n, i) => (
              <li key={n.title}>
                <FadeInOnScroll delay={i * 150}>
                  <div className="border-t-2 border-gilt pt-5">
                    <p aria-hidden="true" className="font-serif text-4xl font-medium text-gilt">{i + 1}</p>
                    <h3 className="mt-3 font-serif text-xl font-medium text-ink">{n.title}</h3>
                    <p className="mt-2 text-pretty text-ink/70">{n.body}</p>
                  </div>
                </FadeInOnScroll>
              </li>
            ))}
          </ol>
        </section>

        <footer className="border-t border-ink/10 py-10 text-sm text-ink/50">
          {r.notes.map((n) => (
            <p key={n} className="mt-1 text-pretty">
              {n}
            </p>
          ))}
        </footer>
      </div>
    </main>
  );
}
