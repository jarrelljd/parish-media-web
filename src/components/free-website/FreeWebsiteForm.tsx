"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import FormConsent from "@/components/FormConsent";
import { submitFreeWebsiteRequest, type FreeWebsiteState } from "@/app/actions";
import { trackLead, trackSignup } from "@/lib/pixel";
import { SITE_STYLES, STYLE_OUR_PICK, formatDeliveryDate, greetingName } from "@/data/freeWebsite";
import { NO_QUALIFYING_ROLE, freeGuideRoles } from "@/data/freeGuideRoles";
import { BOOKING_PREFILL_KEY, type BookingPrefill } from "@/data/booking";

const initialState: FreeWebsiteState = { status: "idle" };

const INPUT =
  "mt-2 w-full rounded-xl border border-navy/15 bg-offwhite px-4 py-3 transition-colors text-navy outline-none focus:border-navy/50 focus:bg-white focus:ring-2 focus:ring-gold/30";

// Same shape as the /free-guide form (FreeGuideForm.tsx): name, phone, email,
// and role first; once those are filled in (and the role qualifies), the
// parish name and city slide open. No website field on purpose (people quit
// forms to go look it up); the build job finds the site from name + city. Same roles list, so "None of the Above"
// is turned away the same way.
//
// Pastor buy-in, on purpose as friction: the pastor decides, so anyone who
// isn't the pastor must confirm he wants to see a new site, then give his
// name and email. The site goes to him with them copied, so a staff member
// scrolling past won't submit on a whim.
const PASTOR_ROLE = "Pastor";

export default function FreeWebsiteForm() {
  const [state, formAction, pending] = useActionState(submitFreeWebsiteRequest, initialState);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [organization, setOrganization] = useState("");
  const [cityState, setCityState] = useState("");
  const [style, setStyle] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [pastorName, setPastorName] = useState("");
  const [pastorEmail, setPastorEmail] = useState("");
  const ineligible = role === NO_QUALIFYING_ROLE;
  const needsPastor = role !== "" && role !== PASTOR_ROLE && !ineligible;
  const pastorReady =
    role === PASTOR_ROLE || (confirmed && pastorName.trim() !== "" && pastorEmail.trim() !== "");
  const showMore = name.trim() !== "" && email.trim() !== "" && role !== "" && !ineligible && pastorReady;
  const done = state.status === "success";
  const doneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status !== "success") return;
    // Browser half of the events; the server sent the same ids to the
    // Conversions API. Every role fires WebsiteRequest; only pastors get an
    // eventId back, so only they fire a Lead. Tracking must never block the
    // next step.
    try {
      trackSignup("WebsiteRequest", "Free Website Redesign", role, state.signupEventId);
    } catch (err) {
      console.error("Failed to fire Meta Pixel WebsiteRequest:", err);
    }
    if (state.eventId) {
      try {
        trackLead("Free Website Redesign", state.eventId);
      } catch (err) {
        console.error("Failed to fire Meta Pixel Lead (free website):", err);
      }
    }
    // The form swaps to a confirmation in place (no separate thank-you page),
    // so bring it into view.
    doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    // Pastors go on to book their review meeting, after a moment to read the
    // confirmation (same as the other lead forms). Staff stay here: their
    // pastor books once the site reaches him.
    if (role !== PASTOR_ROLE) return;
    try {
      const prefill: BookingPrefill = {
        name: name.trim(),
        email: email.trim(),
        role,
        parish: organization.trim(),
        cityState: cityState.trim(),
      };
      sessionStorage.setItem(BOOKING_PREFILL_KEY, JSON.stringify(prefill));
    } catch {
      // Private mode: Calendly just asks for everything itself.
    }
    const t = setTimeout(() => {
      window.location.href = "/free-website/book";
    }, 1500);
    return () => clearTimeout(t);
    // Runs once per submission; the form fields are read at that moment.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.status, state.eventId, state.signupEventId, role]);

  if (done) {
    const who = greetingName(name);
    const when = state.deliverBy ? formatDeliveryDate(new Date(state.deliverBy)) : "";
    return (
      <div
        ref={doneRef}
        role="status"
        className="rounded-3xl bg-white p-8 text-center shadow-xl shadow-navy/5 ring-1 ring-navy/5 sm:p-10"
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gold text-navy shadow-lg shadow-gold/30">
          <Check className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
        </span>
        <p className="mt-5 text-balance font-serif text-3xl font-medium text-navy">
          {who ? <>Thank you, {who}.</> : <>Thank you.</>}
        </p>
        {needsPastor ? (
          <p className="mx-auto mt-3 max-w-md text-pretty text-lg leading-relaxed text-navy/75">
            We&rsquo;ll send your new website to {pastorName.trim()}, with you copied
            {when ? <>, by <span className="font-semibold text-navy">{when}</span></> : <> within 72&nbsp;hours</>}.
          </p>
        ) : (
          <p className="mx-auto mt-3 max-w-md text-pretty text-lg leading-relaxed text-navy/75">
            Your new website will be in your inbox
            {when ? <> by <span className="font-semibold text-navy">{when}</span></> : <> within 72&nbsp;hours</>}.
            <span className="mt-2 block text-base text-navy/60">Next, step 2 of 2: book your review&nbsp;meeting&hellip;</span>
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="space-y-5 rounded-3xl bg-white p-8 shadow-xl shadow-navy/5 ring-1 ring-navy/5 sm:p-10"
    >
      <div>
        <p className="text-balance font-serif text-2xl font-medium tracking-tight text-navy">
          Get Your Free Parish Website Redesign
        </p>
        <p className="mt-1 text-sm text-navy/60">
          Tell us about your role and we&rsquo;ll get started.
        </p>
      </div>

      {state.status === "error" && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </div>
      )}

      <div>
        <label htmlFor="fw-name" className="block text-sm font-medium text-navy">
          Full Name (First and Last)
        </label>
        <input
          id="fw-name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="John Smith"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={INPUT}
        />
      </div>

      <div>
        <label htmlFor="fw-phone" className="block text-sm font-medium text-navy">
          Cell Phone
        </label>
        <input
          id="fw-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          pattern="^(?:\D*\d){10,}\D*$"
          title="Please enter a valid phone number (at least 10 digits)"
          placeholder="(555) 123-4567"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          aria-describedby="fw-phone-note"
          className={INPUT}
        />
        <p id="fw-phone-note" className="mt-2 text-sm text-navy/60">
          We&rsquo;ll text or call when your site is ready, or if we have&nbsp;questions.
        </p>
      </div>

      <div>
        <label htmlFor="fw-email" className="block text-sm font-medium text-navy">
          Email
        </label>
        <input
          id="fw-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          pattern="^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
          title="Please enter a valid email address (e.g. name@example.com)"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className={INPUT}
        />
      </div>

      <div>
        <label htmlFor="fw-role" className="block text-sm font-medium text-navy">
          Your Role
        </label>
        <select
          id="fw-role"
          name="role"
          required
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className={`${INPUT} ${role === "" ? "text-navy/50" : "text-navy"}`}
        >
          <option value="" disabled>
            Select your role
          </option>
          {freeGuideRoles.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>
        {ineligible && (
          <p className="mt-3 rounded-lg bg-gold/10 px-4 py-3 text-sm text-navy/80">
            The free redesign is only for the parish roles listed&nbsp;above.
          </p>
        )}
      </div>

      {/* Not the pastor: confirm he's on board, then tell us how to reach him. */}
      <div
        className={`grid overflow-hidden transition-all duration-500 ease-out motion-reduce:transition-none ${
          needsPastor ? "grid-rows-[1fr] opacity-100" : "!mt-0 grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0">
          <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-gold/10 px-4 py-4 text-sm leading-relaxed text-navy">
            <input
              type="checkbox"
              name="pastorConfirmed"
              value="yes"
              required={needsPastor}
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              tabIndex={needsPastor ? 0 : -1}
              className="mt-0.5 h-5 w-5 shrink-0 accent-navy"
            />
            <span>
              Our pastor knows I&rsquo;m looking into this and is open to
              seeing a new&nbsp;website.
            </span>
          </label>
        </div>
      </div>

      <div
        className={`grid overflow-hidden transition-all duration-500 ease-out motion-reduce:transition-none ${
          needsPastor && confirmed ? "grid-rows-[1fr] opacity-100" : "!mt-0 grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 space-y-5">
          <p className="text-sm leading-relaxed text-navy/70">
            When it&rsquo;s ready, we&rsquo;ll send it to you both, so he can
            take a look and knows it came from&nbsp;you.
          </p>
          <div>
            <label htmlFor="fw-pastor-name" className="block text-sm font-medium text-navy">
              Pastor&rsquo;s Name
            </label>
            <input
              id="fw-pastor-name"
              name="pastorName"
              type="text"
              required={needsPastor && confirmed}
              tabIndex={needsPastor && confirmed ? 0 : -1}
              placeholder="Fr. Michael Smith"
              value={pastorName}
              onChange={(e) => setPastorName(e.target.value)}
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="fw-pastor-email" className="block text-sm font-medium text-navy">
              Pastor&rsquo;s Email
            </label>
            <input
              id="fw-pastor-email"
              name="pastorEmail"
              type="email"
              required={needsPastor && confirmed}
              tabIndex={needsPastor && confirmed ? 0 : -1}
              pattern="^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
              title="Please enter your pastor's email address"
              placeholder="pastor@yourparish.org"
              value={pastorEmail}
              onChange={(e) => setPastorEmail(e.target.value)}
              className={INPUT}
            />
          </div>
        </div>
      </div>

      <div
        className={`grid overflow-hidden transition-all duration-500 ease-out motion-reduce:transition-none ${
          showMore ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="min-h-0 space-y-5">
          <div>
            <label htmlFor="fw-organization" className="block text-sm font-medium text-navy">
              Name of Parish
            </label>
            <input
              id="fw-organization"
              name="organization"
              type="text"
              required={showMore}
              placeholder="St. Mary Parish"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
              className={INPUT}
            />
          </div>

          <div>
            <label htmlFor="fw-city" className="block text-sm font-medium text-navy">
              City/State
            </label>
            <input
              id="fw-city"
              name="cityState"
              type="text"
              required={showMore}
              placeholder="Reno, NV"
              value={cityState}
              onChange={(e) => setCityState(e.target.value)}
              className={INPUT}
            />
          </div>

          {/* Style: required, so the build agent always knows what to make.
              "Let us choose" keeps anyone from getting stuck. */}
          <fieldset>
            <legend className="block text-sm font-medium text-navy">Choose a Style</legend>
            <div className="mt-2 grid grid-cols-2 gap-3">
              {[...SITE_STYLES.map((s) => ({ value: s.name, label: s.name, image: s.example.image })), { value: STYLE_OUR_PICK, label: STYLE_OUR_PICK, image: "" }].map((s) => {
                const on = style === s.value;
                return (
                  <label
                    key={s.value}
                    className={`cursor-pointer overflow-hidden rounded-xl bg-offwhite ring-2 transition-all has-[:focus-visible]:ring-navy ${
                      s.image ? "" : "col-span-2"
                    } ${on ? "ring-navy shadow-md shadow-navy/15" : "ring-navy/10 hover:ring-navy/25"}`}
                  >
                    <input
                      type="radio"
                      name="style"
                      value={s.value}
                      required={showMore}
                      tabIndex={showMore ? 0 : -1}
                      checked={on}
                      onChange={() => setStyle(s.value)}
                      className="sr-only"
                    />
                    {s.image && (
                      <span className="relative block aspect-[16/10] bg-parchment">
                        <Image src={s.image} alt="" fill sizes="12rem" className="object-cover object-top" />
                      </span>
                    )}
                    <span className="flex items-center justify-between gap-3 px-3 py-2 text-sm font-semibold text-navy">
                      {s.image ? (
                        s.label
                      ) : (
                        <span>
                          {s.label}
                          <span className="block font-normal text-navy/60">
                            We&rsquo;ll pick what fits your parish&nbsp;best.
                          </span>
                        </span>
                      )}
                      {on && (
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} className="h-4 w-4" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" d="m5 13 4 4L19 7" />
                        </svg>
                      )}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        </div>
      </div>

      <button
        type="submit"
        disabled={pending || ineligible}
        className={`w-full rounded-full bg-gold px-8 py-3.5 text-base font-semibold text-navy shadow-lg shadow-gold/30 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-gold/40 disabled:translate-y-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${
          ineligible ? "disabled:opacity-60" : "disabled:cursor-wait"
        }`}
      >
        {pending ? (
          <span className="inline-flex items-center justify-center gap-2.5">
            <span
              className="h-4 w-4 animate-spin rounded-full border-2 border-navy/25 border-t-navy motion-reduce:animate-none"
              aria-hidden="true"
            />
            Sending&hellip;
          </span>
        ) : (
          "Redesign My Parish Website"
        )}
      </button>
      <FormConsent />
    </form>
  );
}
