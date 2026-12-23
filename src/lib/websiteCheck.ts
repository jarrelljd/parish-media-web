// Scorecard "website" piece (Joe, 2026-12-23): scored only from our own look
// at the parish's homepage, never from a quiz question. Four plain yes/no
// checks, 5 points each, that we can stand behind if a pastor asks:
//   1. Works on a phone: the page is built to resize for phone screens.
//   2. Easy to give: a Give/Donate link on the homepage (or a link to an
//      online giving service), not just a mention of the offertory.
//   3. Easy to say yes: a sign-up, register, volunteer, or RSVP link, or a
//      link to an online form, not just a phone number.
//   4. Kept up to date: served securely (https) and dated this year (or
//      last year, early in the year), in the text or in the address of an
//      image or page added this year.
// Only runs on a site the finder confirmed belongs to the parish. A site we
// can't open (bot check, timeout, a page that's all JavaScript) gives no
// result, and the scorecard scores the piece as unknown.
//
// Server-only (fetches the page), but has no secrets.

import type { SiteFindings } from "@/lib/scorecard";

const GIVING_HOSTS =
  /(osvhub|osv\.com|onlinegiving|givecentral|pushpay|faithdirect|onrealm|realmgiving|tithe\.ly|tithely|givelify|vancopayments|egiving|parishgiving|ourparishgives|weshareapp|weshare\.|faithstreet|easytithe|paypal\.com\/donate|donorbox|ministrybrands|parishsoft|flocknote\.com\/give|givepulse|abundantgiving|joyfulgiving)/i;
const GIVING_TEXT = /\b(give|giving|donate|donation|donations|e-?giving|tithe|tithing|offertory online|stewardship)\b/i;

const FORM_HOSTS =
  /(forms\.gle|docs\.google\.com\/forms|jotform|signupgenius|formstack|wufoo|typeform|cognitoforms|ministryplatform|eventbrite|flocknote|onrealm\.org\/.*\/(forms|register)|ccbchurch|planningcenteronline|churchcenter|breezechms|form\.123formbuilder|smore\.com)/i;
const SIGNUP_TEXT = /\b(sign[\s-]?up|register|registration|volunteer\w*|rsvp|enroll\w*|join(ing)? (a|our|the) (ministr(y|ies)|parish))\b/i;
// "Sign up for our newsletter" isn't a way to say yes to a ministry or event.
const NOT_SIGNUP = /\b(newsletter|bulletin|e-?mail|updates|text alerts)\b/i;

const MONTHS = "(jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*";

type Link = { href: string; text: string };

function links(html: string): Link[] {
  return [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map((m) => {
    const attrs = m[1];
    const href = attrs.match(/href\s*=\s*["']([^"']*)["']/i)?.[1] ?? "";
    const label = [attrs.match(/(?:aria-label|title)\s*=\s*["']([^"']*)["']/i)?.[1] ?? "", m[2].replace(/<[^>]+>/g, " ")]
      .join(" ")
      .replace(/&nbsp;|&#160;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/\s+/g, " ")
      .trim();
    return { href, text: label };
  });
}

function visibleText(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&copy;|&#169;/g, "©")
    .replace(/\s+/g, " ")
    .trim();
}

// The checks themselves, on a homepage we already have. Exported for tests.
export function checkHomepage(html: string, finalUrl: string, now = new Date()): SiteFindings | null {
  const text = visibleText(html);
  // A page that's all JavaScript shows almost nothing until a browser runs
  // it, so we can't say what's on it.
  if (text.length < 300) return null;
  const all = links(html);

  const mobile = /<meta[^>]+name\s*=\s*["']viewport["'][^>]*width\s*=\s*device-width/i.test(html) ||
    /<meta[^>]+content\s*=\s*["'][^"']*width\s*=\s*device-width[^>]+name\s*=\s*["']viewport["']/i.test(html);

  const give = all.some((l) => GIVING_HOSTS.test(l.href) || (GIVING_TEXT.test(l.text) && l.text.length <= 40) || /\/(give|giving|donate|e-?giving|online-giving)\b/i.test(l.href));

  const signup =
    all.some(
      (l) =>
        FORM_HOSTS.test(l.href) ||
        (SIGNUP_TEXT.test(l.text) && l.text.length <= 60 && !NOT_SIGNUP.test(l.text)) ||
        /\/(register|registration|[a-z]+-reg|sign-?up|volunteer\w*|join(ing)?-(our-|the-)?parish)\b/i.test(l.href),
    ) ||
    // A form on the page that asks for more than a search box or a newsletter email.
    [...html.matchAll(/<form\b[\s\S]*?<\/form>/gi)].some((f) => {
      const inputs = (f[0].match(/<(input|textarea|select)\b[^>]*>/gi) ?? []).filter(
        (i) => !/type\s*=\s*["'](hidden|submit|search|button)["']/i.test(i),
      );
      return inputs.length >= 3;
    });

  const year = now.getFullYear();
  const early = now.getMonth() <= 1; // January or February
  // In the page's words, in the address of an image or page added this year
  // (".../uploads/2026/12/...", ".../christmas-schedule-2026/"), or in the
  // page's own "last modified" date.
  const hasYear = (y: number) =>
    new RegExp(`\\b${y}\\b`).test(text) ||
    new RegExp(`(src|href)\\s*=\\s*["'][^"']*\\b${y}\\b`, "i").test(html) ||
    new RegExp(`(modified_time["']\\s+content\\s*=\\s*["']|"dateModified"\\s*:\\s*")${y}`, "i").test(html);
  const datedNow =
    hasYear(year) ||
    (early && hasYear(year - 1)) ||
    // "December 28" with no year, next to this month's name, counts too.
    (new RegExp(`\\b${MONTHS}\\.? \\d{1,2}\\b`, "i").test(text) &&
      new RegExp(`\\b${now.toLocaleString("en-US", { month: "long" })}\\b`, "i").test(text));
  const secure = finalUrl.startsWith("https://");

  return { url: origin(finalUrl), mobile, give, signup, current: secure && datedNow };
}

const origin = (url: string) => {
  try {
    return new URL(url).origin;
  } catch {
    return url;
  }
};

const BOT_WALL = /<title>\s*(just a moment|attention required|access denied|please wait)/i;

// Fetches the homepage (following redirects, so http → https shows) and runs
// the checks. null when we can't read it.
export async function checkParishWebsite(url: string, now = new Date()): Promise<SiteFindings | null> {
  try {
    const res = await fetch(url, {
      redirect: "follow",
      signal: AbortSignal.timeout(12_000),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok || !(res.headers.get("content-type") ?? "").includes("html")) return null;
    const html = (await res.text()).slice(0, 2_000_000);
    if (BOT_WALL.test(html)) return null;
    return checkHomepage(html, res.url || url, now);
  } catch {
    return null;
  }
}
