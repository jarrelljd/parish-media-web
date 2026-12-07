import Nav from "@/components/Nav";
import SiteFooter from "@/components/SiteFooter";

export const LEGAL_EMAIL = "joe@parishmediacompany.com";

export type LegalSection = { heading: string; body: React.ReactNode };

// Shared layout for /privacy and /terms: plain, readable, one column.
export default function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: React.ReactNode;
  sections: LegalSection[];
}) {
  return (
    <>
      <Nav />
      <main className="flex flex-1 flex-col">
        <section className="px-6 py-16 sm:py-24">
          <article className="mx-auto max-w-2xl">
            <h1 className="text-balance font-serif text-4xl font-medium leading-[1.08] sm:text-5xl">
              {title}
            </h1>
            <p className="mt-4 text-sm text-ink/55">Last updated {updated}</p>
            <div className="mt-8 text-pretty text-lg leading-relaxed text-ink/80">{intro}</div>
            {sections.map((s) => (
              <section key={s.heading} className="mt-10">
                <h2 className="font-serif text-2xl font-medium">{s.heading}</h2>
                <div className="mt-3 space-y-4 text-pretty text-lg leading-relaxed text-ink/80 [&_a]:font-medium [&_a]:text-lapis [&_a]:underline [&_a]:decoration-gilt/60 [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_ul]:space-y-2">
                  {s.body}
                </div>
              </section>
            ))}
          </article>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
