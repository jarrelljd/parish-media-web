// Scorecard letter PDF (US Letter), rendered on the server with
// @react-pdf/renderer. Content comes from the letter written at opt-in
// (src/lib/scorecardLetter.ts) plus the scores (buildScorecardDoc); this
// file is layout only.
//
// Reads like a signed letter on letterhead. Order (Joe, 2026-11-16): intro,
// numbered key findings (evidence + why), the booking CTA, what's working,
// "Where I’d start" (one first step and why), then the fixed closing.
// The findings aren't repeated later in the letter. The score sits in the Re: line,
// and the AI may bold or italicize a few phrases (**bold**, *italics*). A
// separate "What we found" page shows the evidence (their recent posts,
// pages, and category scores), with no prose.
//
// Fonts are bundled as WOFF in src/assets/fonts (Fraunces, Source Sans 3,
// and Mrs Saint Delafield for the signature, the same hand as the free-guide
// letter, and Caveat for the grades, written like a teacher's red pen). They're Latin-only, so avoid symbols like "→" in copy.

import path from "path";
import { Circle, Document, Font, Link, Page, Path, StyleSheet, Svg, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { BandTone } from "@/data/scorecard";
import type { PostType } from "@/lib/parishProfile";
import { SCORECARD_BOOKING_URL } from "@/lib/scorecard";
import {
  BOOKING_LINK_TEXT,
  FEED_WEEK,
  FINDINGS_CTA,
  fixedClosing,
  pathCta,
  pathSummary,
  type AnyLetter,
  type LetterEvidence,
  type LetterV2,
  type PathStep,
} from "@/lib/scorecardLetter";
import { capNote, type ScorecardDoc } from "@/lib/scorecardReport";

const fontDir = path.join(process.cwd(), "src", "assets", "fonts");
const font = (file: string) => path.join(fontDir, file);

let fontsReady = false;
function registerFonts() {
  if (fontsReady) return;
  Font.register({
    family: "Fraunces",
    fonts: [
      { src: font("fraunces-latin-400-normal.woff"), fontWeight: 400 },
      { src: font("fraunces-latin-500-normal.woff"), fontWeight: 500 },
      { src: font("fraunces-latin-400-italic.woff"), fontWeight: 400, fontStyle: "italic" },
    ],
  });
  Font.register({
    family: "Source Sans",
    fonts: [
      { src: font("source-sans-3-latin-400-normal.woff"), fontWeight: 400 },
      { src: font("source-sans-3-latin-600-normal.woff"), fontWeight: 600 },
      { src: font("source-sans-3-latin-700-normal.woff"), fontWeight: 700 },
      { src: font("source-sans-3-latin-400-italic.woff"), fontWeight: 400, fontStyle: "italic" },
    ],
  });
  Font.register({ family: "Signature", src: font("mrs-saint-delafield-latin-400-normal.woff") });
  Font.register({ family: "Grade", src: font("caveat-latin-700-normal.woff") });
  // No mid-word hyphen breaks.
  Font.registerHyphenationCallback((word) => [word]);
  fontsReady = true;
}

const navy = "#1b2a4a";
const ink = "#232a38";
const muted = "#6a6f7b";
const rule = "#d9d4c9";
const gold = "#b08d2a";
const paper = "#faf8f4";
const missingRed = "#8c3b2b";
const lapis = "#1f3263";
const tierLabel = { low: "Needs attention", mid: "Room to grow", high: "Strong" } as const;
// Band colors, chosen to stay readable printed on white.
const bandColor: Record<BandTone, string> = {
  critical: "#b3261e",
  atRisk: "#c25a14",
  stalled: "#a77a00",
  gaps: "#5b8a2e",
  thriving: "#1f7a3f",
};

const POST_LABEL: Record<PostType, { label: string; color: string }> = {
  homily_clip: { label: "Homily clip", color: navy },
  value_video: { label: "Teaching video", color: navy },
  activity: { label: "Parish life", color: gold },
  connection: { label: "Story", color: gold },
  flyer: { label: "Flyer", color: missingRed },
  filler: { label: "Filler", color: muted },
};

const s = StyleSheet.create({
  page: {
    paddingTop: 52,
    paddingBottom: 64,
    paddingHorizontal: 72,
    fontFamily: "Source Sans",
    fontSize: 10.5,
    lineHeight: 1.55,
    color: ink,
    backgroundColor: "#fffdf8",
  },
  // Letterhead (page 1): centered mark, spaced wordmark, ornament rule, address.
  letterhead: { alignItems: "center" },
  wordmark: { fontFamily: "Fraunces", fontSize: 15.5, color: navy, letterSpacing: 3.2, marginTop: 7 },
  ornament: { flexDirection: "row", alignItems: "center", width: "100%", marginTop: 8 },
  ornamentLine: { flex: 1, height: 0.6, backgroundColor: gold },
  diamond: { width: 4.5, height: 4.5, backgroundColor: gold, transform: "rotate(45deg)", marginHorizontal: 7 },
  address: { fontSize: 7.5, color: muted, letterSpacing: 1.4, marginTop: 6 },
  // Compact letterhead (evidence page)
  miniHead: { flexDirection: "row", alignItems: "center", paddingBottom: 8, borderBottomWidth: 0.6, borderBottomColor: gold },
  miniWordmark: { fontFamily: "Fraunces", fontSize: 11.5, color: navy, letterSpacing: 2.2, marginLeft: 8, flex: 1 },
  date: { marginTop: 26, marginBottom: 14 },
  recipient: { marginBottom: 16, color: ink },
  reLine: { flexDirection: "row", alignItems: "flex-start", marginBottom: 18 },
  p: { marginBottom: 8 },
  link: { color: navy, textDecoration: "underline" },
  signature: { fontFamily: "Signature", fontSize: 34, color: lapis, marginTop: 2, marginBottom: 6, lineHeight: 1.35 },
  footer: { position: "absolute", bottom: 38, left: 72, right: 72, fontSize: 7.5, color: muted, letterSpacing: 1, textAlign: "center" },
  // Evidence page
  h1: { fontFamily: "Fraunces", fontSize: 19, color: navy, marginTop: 18, marginBottom: 2 },
  sub: { color: muted, fontSize: 9.5, marginTop: 2, marginBottom: 2 },
  h2: { fontFamily: "Fraunces", fontSize: 13, color: navy, marginTop: 14, marginBottom: 5 },
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
  tile: { width: "33.333%", padding: 4 },
  tileInner: { backgroundColor: paper, borderRadius: 4, paddingVertical: 6, paddingHorizontal: 9, borderLeftWidth: 3 },
  tileTop: { flexDirection: "row", justifyContent: "space-between", fontSize: 8.5, color: muted },
  tileType: { fontFamily: "Fraunces", fontSize: 11.5, marginTop: 1, lineHeight: 1.3 },
  tileMeta: { fontSize: 8.5, color: muted, marginTop: 1 },
  stats: { flexDirection: "row", borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: rule, paddingVertical: 6 },
  stat: { flex: 1, paddingRight: 8 },
  statLabel: { fontSize: 8.5, color: muted },
  statValue: { fontSize: 10, color: navy },
  scoreRow: { flexDirection: "row", paddingVertical: 3, borderBottomWidth: 0.5, borderBottomColor: rule, fontSize: 10 },
  scoreHeader: { fontSize: 8.5, color: muted, borderBottomColor: navy, borderBottomWidth: 0.75 },
  colLabel: { flex: 1 },
  colTier: { width: 120, color: muted },
  colScore: { width: 56, textAlign: "right" },
});

export const PMC_ADDRESS = "808 W. Main St., Suite C  ·  Visalia, CA";

// The site's church-window mark (src/components/BrandMark.tsx), redrawn for the PDF.
function Mark({ size = 26 }: { size?: number }) {
  return (
    <Svg viewBox="0 0 28 36" width={(size * 28) / 36} height={size}>
      <Path d="M1.5 35V14a12.5 12.5 0 0 1 25 0v21z" stroke={gold} strokeWidth={1.5} fill="none" />
      <Path d="M5 35V14.5a9 9 0 0 1 18 0V35" stroke={gold} strokeWidth={0.9} fill="none" />
      <Circle cx={14} cy={12} r={3.2} stroke={gold} strokeWidth={0.9} fill="none" />
      <Circle cx={14} cy={12} r={0.9} fill={gold} />
      <Path d="M14 15.2V35M8.5 22h11" stroke={gold} strokeWidth={0.9} fill="none" />
      <Path d="M0 35h28" stroke={gold} strokeWidth={1.5} fill="none" />
    </Svg>
  );
}

function Letterhead() {
  return (
    <View style={s.letterhead}>
      <Mark />
      <Text style={s.wordmark}>PARISH MEDIA COMPANY</Text>
      <View style={s.ornament}>
        <View style={s.ornamentLine} />
        <View style={s.diamond} />
        <View style={s.ornamentLine} />
      </View>
      <Text style={s.address}>{`${PMC_ADDRESS.toUpperCase()}  ·  PARISHMEDIACOMPANY.COM`}</Text>
    </View>
  );
}

function MiniLetterhead() {
  return (
    <View style={s.miniHead}>
      <Mark size={18} />
      <Text style={s.miniWordmark}>PARISH MEDIA COMPANY</Text>
      <Text style={{ fontSize: 7.5, color: muted, letterSpacing: 1 }}>PARISHMEDIACOMPANY.COM</Text>
    </View>
  );
}

// Footer address, on every page.
function PageChrome() {
  return (
    <>
      {/* Plain text: react-pdf's render-prop footers (page numbers) don't print here. */}
      <Text style={s.footer} fixed>{`Parish Media Company  ·  ${PMC_ADDRESS}`}</Text>
    </>
  );
}

// The key findings: a typed numbered list, bold title + one sentence.
function KeyFindings({ letter }: { letter: LetterV2 }) {
  return (
    <View style={{ marginBottom: 4 }}>
      {letter.findings.map((f, i) => (
        <View key={i} style={{ flexDirection: "row", marginBottom: 6 }} wrap={false}>
          <Text style={{ width: 22, paddingLeft: 6, fontWeight: 700, color: navy }}>{i + 1}.</Text>
          <Text style={{ flex: 1 }}>
            <Text style={{ fontWeight: 700, color: navy }}>{f.t}.</Text> <Rich text={f.s} />
          </Text>
        </View>
      ))}
    </View>
  );
}

// The five-piece checklist: a drawn mark (the fonts have no check glyph),
// the piece in bold, then what we saw.
const pathGreen = "#1f7a3f";
function PathMark({ s: status }: { s: PathStep["s"] }) {
  return (
    <Svg viewBox="0 0 12 12" width={10} height={10} style={{ marginTop: 3 }}>
      {status === "yes" ? (
        <>
          <Circle cx={6} cy={6} r={5.6} fill={pathGreen} />
          <Path d="M3.4 6.2l1.8 1.8 3.5-3.7" stroke="#ffffff" strokeWidth={1.3} fill="none" />
        </>
      ) : status === "part" ? (
        <>
          <Circle cx={6} cy={6} r={5.1} stroke={gold} strokeWidth={1} fill="none" />
          <Path d="M6 0.9a5.1 5.1 0 0 1 0 10.2z" fill={gold} />
        </>
      ) : (
        <Circle cx={6} cy={6} r={5.1} stroke={missingRed} strokeWidth={1.1} fill="none" />
      )}
    </Svg>
  );
}

const PATH_STATUS = { yes: "In place", part: "Partway", no: "Missing" } as const;

// Report-card grades (Joe, 2026-12-23): written by hand in red pen, the way
// a teacher marks a paper. One ink for every grade, no boxes or colors.
const gradeInk = "#b3261e";
const gradeText = { fontFamily: "Grade", color: gradeInk } as const;

function PathList({ path }: { path: PathStep[] }) {
  // Graded letters (Joe, 2026-12-23): typed like the rest of the letter, a
  // small section per piece (bold numbered heading, then a plain paragraph in
  // the body's font, size, and color; no boxes or rules), with the grade
  // marked by hand in the left margin beside the heading.
  if (path.some((p) => p.g && p.b)) {
    return (
      <View style={{ marginTop: 2, marginBottom: 4 }}>
        {path.map((p, i) => (
          <View key={i} wrap={false} style={{ position: "relative", marginBottom: 4 }}>
            <Text style={[gradeText, { position: "absolute", left: -34, top: -6, fontSize: 22, lineHeight: 1 }]}>{p.g}</Text>
            <Text style={{ fontWeight: 700, color: navy, marginBottom: 1 }}>{`${i + 1} - ${p.k}`}</Text>
            <Text style={s.p}>{`${p.n}. ${p.b}`}</Text>
          </View>
        ))}
      </View>
    );
  }
  return (
    <View style={{ backgroundColor: paper, borderRadius: 4, paddingVertical: 8, paddingHorizontal: 12, marginTop: 2, marginBottom: 8 }} wrap={false}>
      {path.map((p, i) => (
        <View key={i} style={{ flexDirection: "row", marginBottom: i === path.length - 1 ? 0 : p.g ? 6 : 4 }}>
          <View style={{ width: p.g ? 24 : 16 }}>
            {p.g ? <Text style={[gradeText, { fontSize: 19, lineHeight: 1, marginTop: -3 }]}>{p.g}</Text> : <PathMark s={p.s} />}
          </View>
          <Text style={{ flex: 1 }}>
            <Text style={{ fontWeight: 700, color: navy }}>{p.k}.</Text>{" "}
            {p.g ? null : (
              <>
                <Text style={{ color: p.s === "no" ? missingRed : p.s === "part" ? gold : pathGreen, fontWeight: 600 }}>{PATH_STATUS[p.s]}:</Text>{" "}
              </>
            )}
            <Text style={{ color: muted }}>{p.n}</Text>
          </Text>
        </View>
      ))}
    </View>
  );
}

// The booking box in the new letter.
function PathCtaBox({ url, parish }: { url: string; parish: string }) {
  const c = pathCta(parish);
  return (
    <View
      style={{ backgroundColor: paper, borderLeftWidth: 3, borderLeftColor: gold, paddingVertical: 9, paddingHorizontal: 12, marginTop: 4, marginBottom: 14 }}
      wrap={false}
    >
      <Text>
        <Text style={{ fontWeight: 700, color: navy }}>{c.lead}</Text>{" "}
        <Link src={url} style={s.link}>
          {c.link}
        </Link>{" "}
        {c.rest}
      </Text>
    </View>
  );
}

// The booking CTA right after the key findings, before the detail.
function FindingsCta({ url }: { url: string }) {
  return (
    <View
      style={{ backgroundColor: paper, borderLeftWidth: 3, borderLeftColor: gold, paddingVertical: 9, paddingHorizontal: 12, marginTop: 4, marginBottom: 14 }}
      wrap={false}
    >
      <Text>
        <Text style={{ fontWeight: 700, color: navy }}>{FINDINGS_CTA.lead}</Text>{" "}
        <Link src={url} style={s.link}>
          {FINDINGS_CTA.link}
        </Link>{" "}
        {FINDINGS_CTA.rest}
      </Text>
    </View>
  );
}

// A small typed label above a section of the letter.
function Label({ children }: { children: string }) {
  return (
    <Text style={{ fontWeight: 700, color: navy, marginTop: 4, marginBottom: 3 }} minPresenceAhead={40}>
      {children}
    </Text>
  );
}

// The letter body's light markup: **bold** and *italics*, nothing else.
function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <Text key={i} style={{ fontWeight: 700, color: navy }}>
            {part.slice(2, -2)}
          </Text>
        ) : part.startsWith("*") && part.endsWith("*") && part.length > 2 ? (
          <Text key={i} style={{ fontStyle: "italic" }}>
            {part.slice(1, -1)}
          </Text>
        ) : (
          part.replace(/\*/g, "")
        ),
      )}
    </>
  );
}

// Turns the closing's booking words ("pick a time here") into a real link.
function Linked({ text, url }: { text: string; url: string }) {
  const parts = text.split(BOOKING_LINK_TEXT).flatMap((part, i) => (i ? [BOOKING_LINK_TEXT, part] : [part]));
  return (
    <Text style={s.p} orphans={2} widows={2}>
      {parts.map((part, i) =>
        part === BOOKING_LINK_TEXT ? (
          <Link key={i} src={url} style={s.link}>
            {part}
          </Link>
        ) : (
          part
        ),
      )}
    </Text>
  );
}

const fmt = (n: number) => Math.round(n).toLocaleString("en-US");
const followers = (v: number | null | false) => (v === false ? "Not found" : v === null ? "Found" : `${fmt(v)} followers`);

function Evidence({ ev }: { ev: LetterEvidence }) {
  return (
    <View>
      {ev.posts.length > 0 && (
        <>
          <Text style={s.h2}>Your last {ev.posts.length} posts</Text>
          <View style={s.grid}>
            {ev.posts.map((p, i) => {
              const t = p.t ? POST_LABEL[p.t] : { label: "Post", color: muted };
              return (
                <View key={i} style={s.tile} wrap={false}>
                  <View style={[s.tileInner, { borderLeftColor: t.color }]}>
                    <View style={s.tileTop}>
                      <Text>{p.p === "fb" ? "Facebook" : "Instagram"}</Text>
                      <Text>{p.d}</Text>
                    </View>
                    <Text style={[s.tileType, { color: t.color }]}>{t.label}</Text>
                    <Text style={s.tileMeta}>
                      {p.v ? "Video  ·  " : ""}
                      {fmt(p.r)} {p.r === 1 ? "like or comment" : "likes and comments"}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        </>
      )}
      <Text style={s.h2}>Your pages</Text>
      <View style={s.stats}>
        {[
          ["Website", ev.web ?? "Not found"],
          ["Facebook", followers(ev.fb)],
          ["Instagram", followers(ev.ig)],
          ...(ev.ads === "none" ? [["Meta’s Ad Library", "No active ads"]] : []),
        ].map(([label, value]) => (
          <View key={label} style={s.stat}>
            <Text style={s.statLabel}>{label}</Text>
            <Text style={s.statValue}>{value}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function Scores({ doc, title = true }: { doc: ScorecardDoc; title?: boolean }) {
  const r = doc.report;
  const toneColor = bandColor[r.band.tone];
  const note = capNote(r);
  return (
    <View wrap={false}>
      {title ? <Text style={s.h2}>Your scores</Text> : null}
      <View style={[s.scoreRow, s.scoreHeader]}>
        <Text style={s.colLabel}>Category</Text>
        <Text style={[s.colTier, { color: muted }]}>Grade</Text>
        <Text style={s.colScore}>Score</Text>
      </View>
      {r.categories.map((c) => (
        <View key={c.id} style={s.scoreRow}>
          <Text style={[s.colLabel, { color: navy }]}>{c.label}</Text>
          {c.checked === false ? (
            <Text style={s.colTier}>Not checked yet</Text>
          ) : c.grade ? (
            <Text style={[s.colTier, gradeText, { fontSize: 15, lineHeight: 1, marginTop: -3, marginBottom: -3 }]}>{c.grade}</Text>
          ) : (
            <Text style={[s.colTier, c.tier === "low" ? { color: missingRed } : {}]}>{tierLabel[c.tier]}</Text>
          )}
          <Text style={s.colScore}>
            {c.points} / {c.max}
          </Text>
        </View>
      ))}
      <View style={[s.scoreRow, { borderBottomWidth: 0 }]}>
        <Text style={[s.colLabel, { fontWeight: 700, color: navy }]}>Total</Text>
        {r.grade ? (
          <View style={[s.colTier, { flexDirection: "row" }]}>
            <Text style={[gradeText, { fontSize: 15, lineHeight: 1, marginTop: -3, marginBottom: -3, marginRight: 6 }]}>{r.grade}</Text>
            <Text style={{ fontWeight: 700, color: toneColor }}>{r.band.label}</Text>
          </View>
        ) : (
          <Text style={[s.colTier, { fontWeight: 700, color: toneColor }]}>{r.band.label}</Text>
        )}
        <Text style={[s.colScore, { fontWeight: 700, color: toneColor }]}>{r.score} / 100</Text>
      </View>
      {note ? <Text style={{ fontSize: 9, fontStyle: "italic", color: muted, marginTop: 4 }}>{note}</Text> : null}
    </View>
  );
}

export type LetterPdfInput = {
  doc: ScorecardDoc;
  letter: AnyLetter;
  greeting: string; // "Hi Father,"
  isPastor: boolean;
  // Where the booking links go: the scorecard summary calendar, with the
  // lead's name filled in when we have it.
  bookingUrl?: string;
  // Leave out the "What we found" page (to count the letter's own pages).
  letterOnly?: boolean;
};

function LetterPdf({ doc, letter, greeting, isPastor, bookingUrl = SCORECARD_BOOKING_URL, letterOnly = false }: LetterPdfInput) {
  const parishName = doc.parish === "Your parish" ? "the parish" : doc.parish;
  const recipient = [doc.preparedFor, doc.parish === "Your parish" ? "" : doc.parish, doc.location].filter(Boolean);
  const closing = fixedClosing(parishName, isPastor);
  return (
    <Document title={`A letter for ${parishName}`} author="Joe Jarrell, Parish Media Company" subject="Parish Invitation Scorecard">
      <Page size="LETTER" style={s.page}>
        <PageChrome />
        <Letterhead />
        <Text style={s.date}>{doc.date}</Text>
        <View style={s.recipient}>
          {recipient.map((line) => (
            <Text key={line}>{line}</Text>
          ))}
        </View>

        <View style={s.reLine}>
          <Text style={{ fontWeight: 700, width: 30 }}>Re:</Text>
          <Text>
            Your Parish Invitation Scorecard:{" "}
            <Text style={{ fontWeight: 700, textDecoration: "underline" }}>{doc.report.score} out of 100</Text>
          </Text>
          {/* Its own box, so the bigger handwritten letter doesn't push the line down. */}
          {doc.report.grade ? (
            <Text style={[gradeText, { fontSize: 18, lineHeight: 1, marginLeft: 9, marginTop: -6 }]}>{doc.report.grade}</Text>
          ) : null}
        </View>

        <Text style={s.p}>{greeting}</Text>
        {/* Paragraphs flow across pages like a normal letter. Only small
            pieces are kept together, so a page never ends with a big gap. */}
        {letter.v === 3 ? (
          <>
            <Text style={s.p}>{letter.intro}</Text>
            <Label>Your invitation checklist</Label>
            <PathList path={letter.path} />
            <Text style={s.p} orphans={2} widows={2}>
              {pathSummary(letter.path)}
            </Text>
            {letter.gapT ? (
              <>
                <Label>{`The piece that matters most: ${letter.gapT.charAt(0).toLowerCase()}${letter.gapT.slice(1)}`}</Label>
                <Text style={s.p} orphans={2} widows={2}>
                  <Rich text={letter.gap} />
                </Text>
              </>
            ) : null}
            <Text style={s.p} orphans={2} widows={2}>
              <Rich text={letter.proof} />
            </Text>
            <PathCtaBox url={bookingUrl} parish={parishName} />
            {letter.working ? (
              <>
                <Label>What’s working</Label>
                <Text style={s.p} orphans={2} widows={2}>
                  <Rich text={letter.working} />
                </Text>
              </>
            ) : null}
            <Label>Where I’d start</Label>
            <Text style={[s.p, { marginBottom: 12 }]} orphans={2} widows={2}>
              <Rich text={letter.next} />
            </Text>
          </>
        ) : letter.v === 2 ? (
          <>
            <Text style={s.p}>{letter.intro}</Text>
            <KeyFindings letter={letter} />
            <FindingsCta url={bookingUrl} />
            <Label>What’s working</Label>
            <Text style={s.p} orphans={2} widows={2}>
              <Rich text={letter.working} />
            </Text>
            {letter.now ? (
              // Letters written before 2026-11-19 had two advice sections.
              <>
                <Label>{letter.findings.length ? "The first thing I’d fix" : "Where I’d go from here"}</Label>
                <Text style={s.p} orphans={2} widows={2}>
                  <Rich text={letter.next} />
                </Text>
                <Label>Your first step this week</Label>
                <Text style={[s.p, { marginBottom: 12 }]}>{letter.now}</Text>
              </>
            ) : (
              <>
                <Label>Where I’d start</Label>
                <Text style={[s.p, letter.feed ? {} : { marginBottom: 12 }]} orphans={2} widows={2}>
                  <Rich text={letter.next} />
                </Text>
                {letter.feed ? (
                  <Text style={[s.p, { marginBottom: 12 }]} orphans={2} widows={2}>
                    {letter.feed}
                  </Text>
                ) : null}
              </>
            )}
          </>
        ) : (
          letter.body.map((para, i) => (
            <Text key={i} style={s.p} orphans={2} widows={2}>
              <Rich text={para} />
            </Text>
          ))
        )}
        {closing.map((para, i) => (
          <Linked key={`c${i}`} text={para} url={bookingUrl} />
        ))}

        {/* The sign-off stays in one piece. */}
        <View wrap={false}>
          <Text style={{ marginTop: 4 }}>God bless,</Text>
          <Text style={s.signature}>Joe Jarrell</Text>
          <Text style={{ fontWeight: 600, color: navy }}>Joe Jarrell</Text>
          <Text style={{ color: muted }}>Founder, Parish Media Company</Text>
        </View>
      </Page>

      {letterOnly ? null : (
      <Page size="LETTER" style={s.page}>
        <PageChrome />
        <MiniLetterhead />
        <Text style={s.h1}>{letter.ev ? "What we found" : "Your scores"}</Text>
        <Text style={[s.sub, letter.ev ? {} : { marginBottom: 12 }]}>
          {letter.ev
            ? `What we saw on ${parishName}’s public pages, and how your answers scored.`
            : "How your answers scored, by category."}
        </Text>
        {letter.ev ? <Evidence ev={letter.ev} /> : null}
        {letter.v === 3 ? <Text style={{ fontSize: 9, color: muted, marginTop: 8, marginBottom: 2 }}>{FEED_WEEK}</Text> : null}
        <Scores doc={doc} title={!!letter.ev || letter.v === 3} />
      </Page>
      )}
    </Document>
  );
}

export async function renderScorecardPdf(input: LetterPdfInput): Promise<Buffer> {
  registerFonts();
  return renderToBuffer(<LetterPdf {...input} />);
}

// How many pages the letter itself takes (rendered without the "What we
// found" pages). Joe wants 2 at most.
export async function letterPageCount(input: LetterPdfInput): Promise<number> {
  const pdf = await renderScorecardPdf({ ...input, letterOnly: true });
  return (pdf.toString("latin1").match(/\/Type\s*\/Page(?![A-Za-z])/g) ?? []).length;
}
