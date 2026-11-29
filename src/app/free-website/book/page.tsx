import type { Metadata } from "next";
import WebsiteReviewBooking from "@/components/free-website/WebsiteReviewBooking";

export const metadata: Metadata = {
  title: "Book Your Website Review | Parish Media Company",
  description: "Schedule a review meeting for your new parish website.",
  // Only reached after a pastor submits the /free-website form.
  robots: { index: false, follow: false },
};

export default function FreeWebsiteBookPage() {
  return (
    <>
      {/* Same 90% scale as /free-website. */}
      <style>{`html{font-size:90%}`}</style>
      <main className="flex flex-1 flex-col">
        <WebsiteReviewBooking />
      </main>
    </>
  );
}
