import Link from "next/link";

// Small consent line under a lead form's submit button. Carriers check for
// this wording (calls + texts, rates, STOP/HELP, privacy and terms links)
// when approving our texting number (A2P 10DLC), so keep every part of it.
export default function FormConsent({ className = "" }: { className?: string }) {
  const link = "underline underline-offset-2 hover:text-navy";
  return (
    <p className={`text-pretty text-xs leading-relaxed text-navy/55 ${className}`}>
      By submitting this form, you agree to our{" "}
      <Link href="/privacy" target="_blank" className={link}>
        Privacy Policy
      </Link>{" "}
      and{" "}
      <Link href="/terms" target="_blank" className={link}>
        Terms
      </Link>{" "}
      and to receive calls and texts from Parish Media Company about your
      request. Message frequency varies. Msg &amp; data rates may apply. Reply
      STOP to opt out, HELP for&nbsp;help.
    </p>
  );
}
