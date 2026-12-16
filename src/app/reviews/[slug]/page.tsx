import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReview, reviews } from "@/data/reviews";
import ReviewPage from "@/components/review/ReviewPage";

// Only the reviews in src/data/reviews.ts exist; anything else 404s.
export const dynamicParams = false;

export async function generateStaticParams() {
  return reviews.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const r = getReview(slug);
  if (!r) return {};
  return {
    title: r.proposal
      ? `${r.proposal.title} | Parish Media Company`
      : `${r.season}: ${r.parish} | Parish Media Company`,
    description: `Prepared for ${r.proposal?.preparedFor ?? r.preparedFor}.`,
    robots: { index: false, follow: false },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const r = getReview(slug);
  if (!r) notFound();
  return <ReviewPage r={r} />;
}
