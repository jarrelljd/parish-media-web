import type { Metadata } from "next";
import BookingAnnouncementBar from "@/components/BookingAnnouncementBar";
import ParishGrowthContent from "@/components/ParishGrowthContent";

export const metadata: Metadata = {
  title: "Get More People to Say Yes | Parish Media Company",
  description:
    "Homily clips, steady posts, flyers, targeted Facebook and Instagram ads, and a new website that help Catholic parishes get more people to say yes. Month to month, cancel anytime.",
};

export default function ParishGrowthPage() {
  return (
    <>
      {/* Scale this page to 90% (everything is sized in rem), so it feels
          less zoomed in. Only applies while /parish is mounted. */}
      {/* Trial (2026-12-22): EB Garamond headings on this page only, in
          place of Fraunces. Roll out site-wide if Joe likes it. */}
      <style>{`html{font-size:90%} main{--font-fraunces:var(--font-garamond)}`}</style>
      {/* Landing page: no nav links, just a booking CTA bar so visitors stay focused. */}
      <BookingAnnouncementBar />
      <main className="flex flex-1 flex-col">
        <ParishGrowthContent />
      </main>
    </>
  );
}
