/**
 * Server-side validation for the Check Availability inquiry.
 *
 * Returns `{ ok, errors, lead }`. Errors are `{ field, code }` pairs — the
 * browser owns the (translated) wording, so nothing here is user-facing text.
 * `lead` is the normalized record that gets saved to HighLevel.
 *
 * Option values are canonical English on both the EN and ES pages (the ES page
 * only translates the labels), so the CRM receives one consistent value set.
 */

export {
  EVENT_TYPES, OTHER_EVENT_TYPES, WEDDING_ALIASES, OTHER_PARENT_ALIASES,
  canonicalEventType, canonicalOtherEventType, isWeddingEvent, shouldOfferConsult, fold,
} from "./event-type.js";
import { EVENT_TYPES, OTHER_EVENT_TYPES, canonicalEventType, canonicalOtherEventType } from "./event-type.js";
import { matchesConsentText } from "./sms-consent.js";
import { djRequest } from "../dj-choices.js";
import { cleanAttribution, sourcePage } from "./attribution.js";
import { inquiryOptions } from "./choices.js";

const options = inquiryOptions("en");
export const RELATIONS = [
  "I'm A Bride!", "I'm a Groom!", "I'm a Family Member", "I'm a Wedding Planner / Coordinator", "I'm getting married",
];
export const LANGUAGES = ["English", "Spanish"];
export const METHODS = ["SMS", "Email"];

const MAX_GUESTS = 5000;
const MAX_YEARS_AHEAD = 5;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[A-Za-z]{2,}$/;

/** Today's date (YYYY-MM-DD) in the business's time zone. */
export function todayInBusinessTz(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/New_York", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(now);
}

/** Normalize a phone number to E.164, or return "" if it isn't plausible. */
export function normalizePhone(raw) {
  const s = String(raw || "").trim();
  const digits = s.replace(/\D/g, "");
  if (s.startsWith("+") && !s.startsWith("+1")) {
    return digits.length >= 8 && digits.length <= 15 ? "+" + digits : "";
  }
  let nanp = digits;
  if (nanp.length === 11 && nanp[0] === "1") nanp = nanp.slice(1);
  // NANP: area code and exchange can't start with 0 or 1.
  if (nanp.length !== 10 || /^[01]/.test(nanp) || /^[01]/.test(nanp.slice(3))) return "";
  return "+1" + nanp;
}

/** Parse "6pm", "6:00 PM", "6:30 p. m.", "18:00" → "6:00 PM". "" if unparseable or ambiguous. */
export function normalizeTime(raw) {
  const s = String(raw || "").trim().toLowerCase().replace(/\s+/g, " ");
  let m = s.match(/^(\d{1,2})(?::([0-5]\d))? ?([ap])\.? ?m?\.?$/);
  if (m) {
    const h = +m[1];
    if (h < 1 || h > 12) return "";
    return `${h}:${m[2] || "00"} ${m[3] === "a" ? "AM" : "PM"}`;
  }
  m = s.match(/^([01]?\d|2[0-3]):([0-5]\d)$/);
  // 24-hour only when unambiguous ("18:00", "06:30"); "6:00" could be AM or PM.
  if (m && (+m[1] > 12 || m[1].length === 2 && m[1][0] === "0")) {
    const h24 = +m[1];
    const h = h24 % 12 || 12;
    return `${h}:${m[2]} ${h24 < 12 ? "AM" : "PM"}`;
  }
  return "";
}

function isRealDate(ymd) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return false;
  const [y, mo, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
}

function text(v, max) {
  const s = v == null ? "" : String(v).trim().replace(/\s+/g, " ");
  return { value: s, tooLong: s.length > max };
}

export function validateLead(data, { today = todayInBusinessTz() } = {}) {
  const errors = [];
  const err = (field, code) => errors.push({ field, code });
  const lead = {};
  const twoStep = data.inquiryVersion === 2;
  if (data.complete === false) err("complete", "invalid");

  const need = (field, max = 100, optional = false) => {
    const t = text(data[field], max);
    if (!t.value && !optional) err(field, "required");
    else if (t.tooLong) err(field, "too_long");
    lead[field] = t.value;
  };
  const choice = (field, allowed) => {
    const v = text(data[field], 200).value;
    if (!v) err(field, "required");
    else if (!allowed.includes(v)) err(field, "invalid_choice");
    lead[field] = v;
  };

  // Submission identity
  const submissionId = String(data.submissionId || "");
  if (!UUID_RE.test(submissionId)) err("submissionId", "invalid");
  lead.submissionId = submissionId.toLowerCase();

  // Contact details
  need("firstName");
  need("lastName");

  const emailRaw = text(data.email, 254).value;
  if (!emailRaw) err("email", "required");
  else if (!EMAIL_RE.test(emailRaw)) err("email", "invalid_email");
  lead.email = emailRaw.toLowerCase();

  const phoneRaw = text(data.phone, 40).value;
  if (!phoneRaw) err("phone", "required");
  lead.phone = phoneRaw ? normalizePhone(phoneRaw) : "";
  if (phoneRaw && !lead.phone) err("phone", "invalid_phone");

  choice("commLanguage", LANGUAGES);
  choice("preferredMethod", METHODS);

  // A stale checkbox in an email-only submission grants no new consent.
  // The original form also allowed independent SMS opt-in with email.
  lead.smsConsent = data.smsConsent === true && (!twoStep || lead.preferredMethod === "SMS");
  if (lead.preferredMethod === "SMS" && !lead.smsConsent) err("smsConsent", "consent_required_for_sms");
  lead.consentText = lead.smsConsent ? text(data.consentText, 1000).value : "";
  if (lead.smsConsent && (!lead.consentText || (twoStep && !matchesConsentText(data.consentText, data.locale)))) {
    err("smsConsent", "invalid");
  }

  // Event. Values are matched loosely (case, accents, Spanish
  // labels) and stored as the canonical English option.
  const eventTypeRaw = text(data.eventType, 200).value;
  const eventType = canonicalEventType(eventTypeRaw);
  if (!eventTypeRaw) err("eventType", "required");
  else if (!eventType || !EVENT_TYPES.includes(eventType)) err("eventType", "invalid_choice");
  lead.eventType = eventType;

  if (lead.eventType === "Other") {
    const otherRaw = text(data.eventTypeOther, 200).value;
    const other = canonicalOtherEventType(otherRaw);
    if (!otherRaw) err("eventTypeOther", "required");
    else if (!other || !OTHER_EVENT_TYPES.includes(other)) err("eventTypeOther", "invalid_choice");
    lead.eventTypeOther = other;
  } else lead.eventTypeOther = "";

  const date = text(data.eventDate, 10).value;
  lead.eventDate = date;
  if (!date) err("eventDate", "required");
  else if (!isRealDate(date)) err("eventDate", "invalid_date");
  else if (date < today) err("eventDate", "past_date");
  else {
    const maxYear = Number(today.slice(0, 4)) + MAX_YEARS_AHEAD;
    if (date > `${maxYear}${today.slice(4)}`) err("eventDate", "date_too_far");
  }

  const guestsRaw = text(data.guests, 10).value;
  if (!guestsRaw) { if (!(twoStep && data.guestsPending === true)) err("guests", "required"); }
  else if (!/^\d+$/.test(guestsRaw) || +guestsRaw < 1 || +guestsRaw > MAX_GUESTS) err("guests", "invalid_guests");
  lead.guests = guestsRaw ? String(+guestsRaw || guestsRaw) : "";

  // Ignore removed fields on the two-step form, including values in old
  // browser tabs. Empty values are never written to a returning contact.
  for (const f of ["startTime", "endTime"]) {
    lead[f] = "";
    if (twoStep) continue;
    const raw = text(data[f], 20).value;
    if (!raw) { err(f, "required"); continue; }
    lead[f] = normalizeTime(raw);
    if (!lead[f]) err(f, "invalid_time");
  }

  const wedding = lead.eventType === "Wedding";
  if (wedding) choice("relation", RELATIONS);
  else lead.relation = "";
  for (const key of ["partner1First", "partner1Last", "partner2First", "partner2Last"]) {
    if (wedding && !twoStep) need(key);
    else lead[key] = "";
  }

  // Preserve labels for retries even if the service catalog changes.
  if (twoStep) {
    for (const [key, choices] of [["booth", options.booths], ["service", options.services]]) {
      const id = data[key];
      if (id === undefined || id === "") continue;
      if (typeof id !== "string" || !Object.hasOwn(choices, id)) err(key, "invalid_choice");
      else lead[key] = choices[id];
    }
    if (lead.eventType === "Corporate Event" && data.organization) need("organization", 120, true);
  }
  // A blank means "No preference yet". A missing artist or explicit "No DJ
  // needed" leaves the existing contact preference untouched.
  if (twoStep && data.artist === "none" && (!wedding || lead.booth || lead.service)) {
    lead.noDjNeeded = true;
  } else if (Object.hasOwn(data, "artist")) {
    const request = djRequest(data.artist, wedding, data.ceremony);
    if (!request) err("artist", "invalid_choice");
    else Object.assign(lead, request);
  }

  // Venue and notes
  const stillChoosing = twoStep && data.venuePending === true;
  need("venueName", 200, stillChoosing);
  need("venueCity", 120, stillChoosing && !lead.venueName);
  const notes = String(data.notes == null ? "" : data.notes).trim();
  if (notes.length > 2000) err("notes", "too_long");
  lead.notes = notes;

  // Context (not user-facing fields)
  lead.locale = data.locale === "es" ? "es" : "en";
  const attribution = cleanAttribution(data.attribution);
  lead.sourcePage = attribution ? sourcePage(data.sourcePage) : "";
  if (attribution) lead.attribution = attribution;

  return { ok: errors.length === 0, errors, lead };
}
