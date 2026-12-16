"use client";

import { Download } from "lucide-react";

/**
 * Downloads the proposal. With `href`, a saved PDF of the page; without one,
 * the browser's print dialog, where "Save as PDF" does the same.
 */
export default function PrintButton({
  href,
  label = "Download PDF",
  solid = false,
}: {
  href?: string;
  label?: string;
  solid?: boolean;
}) {
  const cls = `inline-flex items-center gap-2 text-sm font-semibold transition-colors print:hidden ${
    solid ? "bg-ink px-5 py-2.5 text-vellum hover:bg-lapis" : "text-ink underline-offset-4 hover:underline"
  }`;
  const icon = <Download aria-hidden="true" className="h-4 w-4" />;
  if (href) {
    return (
      <a href={href} download className={cls}>
        {icon}
        {label}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => window.print()} className={cls}>
      {icon}
      {label}
    </button>
  );
}
