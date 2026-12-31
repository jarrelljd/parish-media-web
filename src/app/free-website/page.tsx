import type { Metadata } from "next";
import BookingAnnouncementBar from "@/components/BookingAnnouncementBar";
import FreeWebsiteContent from "@/components/free-website/FreeWebsiteContent";

export const metadata: Metadata = {
  title: "Free Parish Website Redesign | Parish Media Company",
  description:
    "We'll redesign your whole parish website for free in 72 hours. If you love it, it's $250 a month with no build fee. If you don't, you owe nothing.",
};

export default function FreeWebsitePage() {
  return (
    <>
      {/* Same 90% scale as /parish (everything is sized in rem). */}
      <style>{`html{font-size:90%}`}</style>
      {/* Landing page: no nav links, just a bar whose button scrolls to the
          form. On phones it appears only after the hero (which has its own
          big button). */}
      <BookingAnnouncementBar label="Get your free redesign" mobileLabel="Get started" revealAfter="hero" />
      <main className="flex flex-1 flex-col">
        <FreeWebsiteContent />
      </main>
    </>
  );
}
