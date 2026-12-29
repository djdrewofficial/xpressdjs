// POST/GET /api/lead — MOCKED HighLevel / alert webhook / Turnstile, real SQLite D1.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  mock, resetMock, env, post, get, wedding, upserts, notes, alerts, sourcePuts, callsTo, jobRows, fieldValue,
  makeD1, META, OLD_S1_WEBHOOK, ALERT_URL,
} from "./helpers.mjs";
import { PINNED_FIELDS, resolveFields, buildCustomFields } from "../lib/lead/highlevel.js";
import { validateLead, normalizePhone, normalizeTime, todayInBusinessTz } from "../lib/lead/validate.js";
import { SCHEMA_SQL } from "../lib/lead/store.js";

beforeEach(resetMock);

// ---- launch requirements / readiness ----------------------------------------------
test("no D1 binding → 503 not_ready, nothing sent to HighLevel", async () => {
  const r = await post(wedding(), env({ LEADS_DB: undefined }));
  assert.equal(r.status, 503);
  assert.equal(r.body.code, "not_ready");
  assert.equal(mock.calls.length, 0);
});

test("missing alert webhook / token / location → 503 not_ready", async () => {
  for (const over of [{ LEAD_ALERT_WEBHOOK_URL: "" }, { LEAD_ALERT_WEBHOOK_URL: "http://plain.example" },
    { GHL_API_TOKEN: "" }, { GHL_LOCATION_ID: "" }]) {
    const r = await post(wedding(), env(over));
    assert.equal(r.status, 503, JSON.stringify(over));
    assert.equal(r.body.code, "not_ready");
  }
  assert.equal(mock.calls.length, 0);
});

test("D1 failing at request time → 503 not_ready (visitor keeps answers client-side)", async () => {
  const broken = { prepare() { throw new Error("D1_ERROR: unavailable"); }, batch() { throw new Error("x"); } };
  const r = await post(wedding(), env({ LEADS_DB: broken }));
  assert.equal(r.status, 503);
  assert.equal(r.body.code, "not_ready");
  assert.equal(upserts().length, 0);
});

test("GET /api/lead readiness: booleans publicly, outbox counts only with the token", async () => {
  const ok = await get(env({ READINESS_TOKEN: "rt" }));
  assert.equal(ok.status, 200);
  assert.equal(ok.body.ready, true);
  assert.equal(ok.body.outbox, undefined);
  const withToken = await get(env({ READINESS_TOKEN: "rt" }), { "X-Readiness-Token": "rt" });
  assert.ok(withToken.body.outbox && Array.isArray(withToken.body.outbox.open));
  const bad = await get(env({ LEADS_DB: undefined, LEAD_ALERT_WEBHOOK_URL: "" }));
  assert.equal(bad.status, 503);
  assert.equal(bad.body.checks.leadsDb, false);
  assert.equal(bad.body.checks.alertWebhook, false);
  assert.ok(!JSON.stringify(bad.body).includes("test-token"), "never echoes secret values");
});

// ---- complete submission ------------------------------------------------------------
test("complete inquiry: contact saved synchronously, then note → source → alert; old S1 webhook never called", async () => {
  const e = env();
  const p = wedding({attribution:{allowed:true, landing:"/wedding-dj-miami/", source:"google", medium:"organic"}});
  const r = await post(p, e);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { ok: true, submissionId: p.submissionId, saved: true, replay: false, bookConsult: true });

  const order = mock.calls.map((c) => c.url.endsWith("/contacts/upsert") ? "upsert"
    : c.url.includes("/notes") ? "note" : c.method === "PUT" ? "source" : c.url === ALERT_URL ? "alert" : "meta");
  assert.deepEqual(order, ["meta", "upsert", "note", "source", "alert"]);
  assert.equal(callsTo((c) => c.url === OLD_S1_WEBHOOK).length, 0, "S1 contact-rewriting webhook not used");

  const u = upserts()[0].body;
  for (const k of ["tags", "source", "dnd", "dndSettings", "assignedTo"]) assert.ok(!(k in u), `upsert must not send ${k}`);
  assert.equal(u.email, "ana@example.com");
  assert.equal(u.phone, "+19545551234");
  assert.equal(fieldValue(u, "EnDkjGtO0tZT1l4oj2ni"), "The Addison");
  assert.equal(fieldValue(u, "wRyrPFfvHjgfJvu0x32G"), "Bilingual please");
  assert.ok(fieldValue(u, "tvb20gkW3iqS94TVxPa9")[0].startsWith("By checking this box"));

  assert.deepEqual(sourcePuts()[0].body, { source: "Website — Miami Wedding DJ" });

  const a = alerts()[0];
  assert.equal(a.headers["X-Xpress-Delivery-Id"], `${p.submissionId}:alert`);
  assert.equal(a.headers["X-Xpress-Attempt"], "1");
  assert.equal(a.body.event, "website_inquiry.completed");
  assert.equal(a.body.version, 1);
  assert.equal(a.body.submissionId, p.submissionId);
  assert.match(a.body.contactId, /^contact_/);
  assert.equal(a.body.smsConsentThisSubmission, "Yes");
  assert.equal(a.body.attempt, 1);

  const sub = e.LEADS_DB.raw.prepare("SELECT * FROM lead_submissions").get();
  assert.equal(sub.status, "saved");
  assert.equal(sub.lead_json, null, "stored inquiry wiped once saved");
  assert.equal(sub.sms_consent, 1);
  assert.equal(sub.consent_text, p.consentText);
  assert.equal(sub.preferred_method, "SMS");
  const jobs = jobRows(e);
  assert.deepEqual(jobs.map((j) => [j.kind, j.status, j.payload]), [
    ["alert", "delivered", null], ["note", "delivered", null], ["save", "delivered", null], ["source", "delivered", null],
  ], "all delivered, personal data wiped from the outbox");
});

test("two-step wedding inquiries require a role and retain it without times or additional names", async () => {
  const p = wedding({
    inquiryVersion: 2, startTime: undefined, endTime: undefined, relation: "I'm a Family Member",
    partner1First: "", partner1Last: "", partner2First: "", partner2Last: "",
    artist: "atomic", ceremony: true, notes: "Outdoor reception",
  });
  const r = await post(p, env());
  assert.equal(r.status, 200);
  assert.equal(r.body.bookConsult, true);
  assert.equal(alerts()[0].body.notes, p.notes);
  assert.equal(alerts()[0].body.partnerAFirstName, "");
  assert.equal(alerts()[0].body.requestedDj, "DJ Atomic");
  assert.equal(alerts()[0].body.startingRate, "$2,750");
  assert.equal(alerts()[0].body.ceremonyCoverage, "On-site ceremony requested");
  assert.match(notes()[0].body.body, /Requested DJ: DJ Atomic\nStarting rate: \$2,750\nCeremony: On-site ceremony requested/);
  assert.equal(alerts()[0].body.relation, p.relation);
  assert.equal(fieldValue(upserts()[0].body, "z2c8pTbP8aOIIHOJ7rp6"), p.relation);
  for (const relation of [undefined, ""]) {
    const { errors } = validateLead({ ...p, relation });
    assert.deepEqual(errors, [{ field: "relation", code: "required" }]);
    assert.equal(validateLead({ ...p, eventType: "Corporate Event", relation }).ok, true);
  }
  assert.equal(fieldValue(upserts()[0].body, "wRyrPFfvHjgfJvu0x32G"), p.notes);
  for (const [key, value] of Object.entries({
    firstName: "", email: "", eventDate: "", guests: "", venueName: "", venueCity: "",
    artist: "invalid", relation: "invalid", smsConsent: false, complete: false,
  })) {
    const { errors } = validateLead({ ...p, [key]: value });
    assert.ok(errors.some(e => e.field === key), key);
  }
  assert.equal(validateLead({ ...p, inquiryVersion: 1 }).ok, false);
});

const djFieldId = "cc2O0FKUVGXIciPlBFvm";
const djOptions = [
  ["drew", "Drew Segura"], ["atomic", "DJ Atomic"], ["naqeeb", "DJ Naqeeb"],
  ["rere", "DJ ReRe"], ["phil", "DJ Phil"], ["recommend", "Help me choose a DJ"], ["", "No preference yet"],
];

for (const locale of ["en", "es"]) {
  test("two-step " + locale + " requests map only to Requested DJ, preserving comments and historical fields", async () => {
    const e = env();
    mock.behavior.upsertNew = false;
    for (const [artist, label] of djOptions) {
      // Simulate a stale tab submitting time and partner data from the previous form.
      const p = wedding({ inquiryVersion: 2, locale, artist, notes: "Salsa & merengue",
        requestedDj: "unverified label", startingRate: "$0", assignedDj: "DJ Atomic" });
      assert.equal((await post(p, e)).status, 200);
      const u = upserts().at(-1).body;
      assert.equal(fieldValue(u, djFieldId), label);
      assert.equal(fieldValue(u, "wRyrPFfvHjgfJvu0x32G"), p.notes);
      for (const id of ["6e0H2XE26RCKmaGphDeB", "kddP7XrKS52pD6CdYSUg", "dPVY9xurcduLSc3Q4eV8",
        "vchmp7srRzRIsk03ONVH", "VzFUtxB9e6rww1kBBdsR", "Y2Xe6bfKlQDpIZeZ0B8L", "KZ95MPxkuGVZCZu1fmcL",
        "zLzyHg3wAJP6YYGeuAUO"]) assert.equal(fieldValue(u, id), undefined, id);
      const alert = alerts().at(-1).body;
      assert.equal(alert.requestedDj, label);
      assert.equal(alert.notes, p.notes);
      for (const key of ["partnerAFirstName","partnerALastName","partnerBFirstName","partnerBLastName","startTime","endTime"]) {
        assert.equal(alert[key], "");
      }
      assert.ok(notes().at(-1).body.body.includes("Requested DJ: " + label));
      assert.doesNotMatch(notes().at(-1).body.body, /Partner [AB]:|Time: /);
      if (artist === "drew") {
        assert.equal(alert.ceremonyCoverage, "On-site ceremony included");
        assert.equal(alert.startingRate, "$2,750");
      } else if (artist === "atomic") {
        assert.equal(alert.ceremonyCoverage, "No ceremony selected");
        assert.equal(alert.startingRate, "$2,500");
      } else {
        assert.equal(alert.ceremonyCoverage, "");
        assert.equal(alert.startingRate, artist && artist !== "recommend" ? "$1,950" : "");
      }
    }
    assert.equal(sourcePuts().length, 0);
  });
}

test("non-wedding requests have no wedding quote and an omitted artist preserves the previous preference", async () => {
  for (const artist of ["atomic", undefined]) {
    const p = wedding({ inquiryVersion: 2, artist, notes: "", eventType: "Corporate Event", ceremony: true });
    assert.equal((await post(p, env())).status, 200);
    const alert = alerts().at(-1).body;
    assert.equal(alert.startingRate, "");
    assert.equal(alert.ceremonyCoverage, "");
    assert.equal(alert.requestedDj, artist ? "DJ Atomic" : "");
    assert.equal(fieldValue(upserts().at(-1).body, djFieldId), artist ? "DJ Atomic" : undefined);
    assert.equal(fieldValue(upserts().at(-1).body, "wRyrPFfvHjgfJvu0x32G"), undefined);
  }
});

test("unrecognized artist IDs never reach HighLevel", async () => {
  for (const artist of ["DJ Atomic", "constructor", "__proto__", ["drew"], null, 0]) {
    const r = await post(wedding({ inquiryVersion: 2, artist }), env());
    assert.equal(r.status, 422);
    assert.deepEqual(r.body.errors, [{ field: "artist", code: "invalid_choice" }]);
  }
  assert.equal(mock.calls.length, 0);
});

test("an incompatible Requested DJ field is skipped rather than misdirecting the preference", () => {
  const field = resolveFields(META.customFields).requestedDj;
  for (const bad of [undefined, { ...field, id: "6e0H2XE26RCKmaGphDeB" }, { ...field, dataType: "TEXT" },
    { ...field, picklistOptions: undefined }, { ...field, picklistOptions: [] }, { ...field, picklistOptions: ["Something else"] }]) {
    const result = buildCustomFields({ requestedDj: "DJ Atomic" }, { requestedDj: bad });
    assert.ok(result.skipped.includes("requestedDj"));
    assert.equal(result.customFields.length, 0);
  }
});

test("visitor gets success even if every follow-up fails; jobs stay queued", async () => {
  const e = env();
  mock.behavior.note = "fail"; mock.behavior.source = "fail"; mock.behavior.alert = "503";
  const r = await post(wedding(), e);
  assert.equal(r.status, 200);
  const followUps = jobRows(e).filter((j) => j.kind !== "save");
  assert.equal(followUps.length, 3);
  assert.ok(followUps.every((j) => j.status === "pending" && j.attempts === 1 && j.payload));
});

test("response is sent before follow-ups finish (calendar isn't held up by alerts)", async () => {
  const e = env();
  mock.behavior.alert = "hang";
  const r = await post(wedding(), e, { jobs: "background" });
  assert.equal(r.status, 200);
  assert.equal(r.pending.length, 1, "follow-ups handed to waitUntil");
  // Let note + source finish inside this test; the alert stays hung (no more calls).
  await new Promise((res) => setTimeout(res, 30));
});

// ---- returning contact ----------------------------------------------------------------
test("returning contact, box unticked, email preference: nothing granted, revoked, tagged or blanked", async () => {
  const e = env();
  mock.behavior.upsertNew = false;
  mock.behavior.contactId = "existing_contact";
  const p = wedding({
    preferredMethod: "Email", smsConsent: false, consentText: "", notes: "",
    eventType: "Corporate Event", relation: "", partner1First: "", partner1Last: "", partner2First: "", partner2Last: "",
  });
  const r = await post(p, e);
  assert.equal(r.status, 200);
  assert.equal(r.body.bookConsult, false);
  const u = upserts()[0].body;
  assert.equal(fieldValue(u, "tvb20gkW3iqS94TVxPa9"), undefined, "SMS Consent field untouched (neither granted nor revoked)");
  for (const k of ["tags", "dnd", "dndSettings", "source"]) assert.ok(!(k in u));
  for (const id of ["wRyrPFfvHjgfJvu0x32G", "z2c8pTbP8aOIIHOJ7rp6", "kddP7XrKS52pD6CdYSUg", "dPVY9xurcduLSc3Q4eV8",
    "vchmp7srRzRIsk03ONVH", "VzFUtxB9e6rww1kBBdsR"]) {
    assert.equal(fieldValue(u, id), undefined, `empty optional/conditional field ${id} not sent`);
  }
  assert.ok(u.customFields.every((f) => f.field_value !== "" && f.field_value != null), "no empty values at all");
  assert.equal(callsTo((c) => /\/tags|\/dnd|campaigns|workflow/.test(c.url)).length, 0);
  assert.equal(sourcePuts().length, 0, "existing contact's Source left alone");
  assert.equal(jobRows(e).some((j) => j.kind === "source"), false);

  const note = notes()[0].body.body;
  assert.match(note, /CONSENT RECORD FOR THIS SUBMISSION/);
  assert.match(note, /box NOT ticked .* This is not an opt-out: existing consent and DND settings were left unchanged/);
  const sub = e.LEADS_DB.raw.prepare("SELECT sms_consent, consent_text, preferred_method FROM lead_submissions").get();
  assert.deepEqual({ ...sub }, { sms_consent: 0, consent_text: null, preferred_method: "Email" });
  assert.equal(alerts()[0].body.smsConsentThisSubmission, "No");
  assert.equal(alerts()[0].body.contactIsNew, false);
});

test("smsConsent must be a real boolean true — strings are not consent", async () => {
  await post(wedding({ preferredMethod: "Email", smsConsent: "true" }), env());
  assert.equal(fieldValue(upserts()[0].body, "tvb20gkW3iqS94TVxPa9"), undefined);
});

test("Spanish visitor, Other event: canonical values, subtype in note + alert", async () => {
  const p = wedding({
    locale: "es", commLanguage: "Spanish", eventType: "Other", eventTypeOther: "Quinceanera",
    relation: "", partner1First: "", partner1Last: "", partner2First: "", partner2Last: "",
  });
  const r = await post(p, env());
  assert.equal(r.body.bookConsult, false);
  const u = upserts()[0].body;
  assert.equal(fieldValue(u, "hLBakaZYdqZdE15Ub6QZ"), "Other");
  assert.equal(fieldValue(u, "SAKxQ1MfRAHEFkCcpFMQ"), "Spanish");
  assert.match(notes()[0].body.body, /Event: Other — Quinceanera/);
  assert.equal(alerts()[0].body.eventTypeLabel, "Quinceanera");
  assert.equal(alerts()[0].body.formLanguage, "es");
});

test("wedding case and label variants still book a consult; anniversary and other types do not", async () => {
  const none = { relation: "", partner1First: "", partner1Last: "", partner2First: "", partner2Last: "" };
  const lower = await post(wedding({ eventType: "  WEDDING " }), env());
  assert.equal(lower.status, 200);
  assert.equal(lower.body.bookConsult, true);
  assert.equal(fieldValue(upserts().at(-1).body, "hLBakaZYdqZdE15Ub6QZ"), "Wedding");

  const boda = await post(wedding({ eventType: "Boda" }), env());
  assert.equal(boda.status, 200);
  assert.equal(boda.body.bookConsult, true);
  assert.equal(fieldValue(upserts().at(-1).body, "hLBakaZYdqZdE15Ub6QZ"), "Wedding");

  const corporate = await post(wedding({ eventType: "evento corporativo", ...none }), env());
  assert.equal(corporate.status, 200);
  assert.equal(corporate.body.bookConsult, false);
  assert.equal(fieldValue(upserts().at(-1).body, "hLBakaZYdqZdE15Ub6QZ"), "Corporate Event");

  const anniversary = await post(wedding({ eventType: "Other", eventTypeOther: "Aniversario de Bodas", ...none }), env());
  assert.equal(anniversary.status, 200);
  assert.equal(anniversary.body.bookConsult, false);
  assert.match(notes().at(-1).body.body, /Event: Other — Wedding Anniversary/);

  const quince = await post(wedding({ eventType: "other", eventTypeOther: "QUINCEAÑERA", ...none }), env());
  assert.equal(quince.body.bookConsult, false);
  assert.equal(alerts().at(-1).body.eventTypeLabel, "Quinceanera");

  const house = await post(wedding({ eventType: "House Party", ...none }), env());
  assert.equal(house.status, 422);
  assert.equal(house.body.bookConsult, undefined);
  assert.ok(house.body.errors.some((x) => x.field === "eventType" && x.code === "invalid_choice"));
});

test("a saved non-wedding cannot reach consult booking by retrying as a wedding", async () => {
  const e = env();
  const p = wedding({
    eventType: "Corporate Event", relation: "", partner1First: "", partner1Last: "", partner2First: "", partner2Last: "",
  });
  const first = await post(p, e);
  assert.equal(first.body.bookConsult, false);
  const flipped = await post(wedding({ submissionId: p.submissionId }), e);
  assert.equal(flipped.status, 200);
  assert.equal(flipped.body.replay, true);
  assert.equal(flipped.body.bookConsult, false, "retry body is ignored once the saved inquiry is not a wedding");
  assert.equal(upserts().length, 1);
});

// ---- validation -------------------------------------------------------------------------
test("invalid submissions are rejected with field codes and nothing is sent", async () => {
  const cases = [
    [{ email: "ana@example" }, "email", "invalid_email"],
    [{ phone: "555-1234" }, "phone", "invalid_phone"],
    [{ eventDate: "2020-01-01" }, "eventDate", "past_date"],
    [{ eventDate: "2027-02-30" }, "eventDate", "invalid_date"],
    [{ eventDate: "2099-01-01" }, "eventDate", "date_too_far"],
    [{ guests: "0" }, "guests", "invalid_guests"],
    [{ startTime: "6:00" }, "startTime", "invalid_time"],
    [{ partner2Last: "" }, "partner2Last", "required"],
    [{ relation: "Cousin" }, "relation", "invalid_choice"],
    [{ eventType: "Other", eventTypeOther: "" }, "eventTypeOther", "required"],
    [{ commLanguage: "French" }, "commLanguage", "invalid_choice"],
    [{ preferredMethod: "SMS", smsConsent: false }, "smsConsent", "consent_required_for_sms"],
    [{ venueCity: " " }, "venueCity", "required"],
    [{ notes: "x".repeat(2001) }, "notes", "too_long"],
    [{ submissionId: "abc" }, "submissionId", "invalid"],
  ];
  for (const [over, field, code] of cases) {
    const r = await post(wedding(over), env());
    assert.equal(r.status, 422, JSON.stringify(over));
    assert.ok(r.body.errors.some((x) => x.field === field && x.code === code),
      `${JSON.stringify(over)} → expected ${field}/${code}, got ${JSON.stringify(r.body.errors)}`);
  }
  const legacy = await post({ firstName: "A", phone: "9545551234", email: "a@b.co", smsConsent: true, stage: "step-1", complete: false }, env());
  assert.equal(legacy.status, 422, "old partial-capture payloads rejected");
  assert.equal(mock.calls.length, 0);
});

test("honeypot pretends success without sending anything", async () => {
  const r = await post(wedding({ company: "spam inc" }), env());
  assert.equal(r.body.ok, true);
  assert.equal(mock.calls.length, 0);
});

// ---- duplicates / retries ---------------------------------------------------------------
test("retrying a saved submission: success, no second save, no second note or alert", async () => {
  const e = env();
  const p = wedding();
  await post(p, e);
  const again = await post({ ...p, turnstileToken: "" }, e);
  assert.equal(again.body.replay, true);
  assert.equal(again.body.bookConsult, true);
  assert.equal(upserts().length, 1);
  assert.equal(notes().length, 1);
  assert.equal(alerts().length, 1);
});

test("double click: concurrent requests with one ID → one save, one alert", async () => {
  const e = env();
  const p = wedding();
  mock.behavior.upsertDelay = 50;
  const [a, b] = await Promise.all([post(p, e), post(p, e)]);
  assert.deepEqual([a.status, b.status].sort(), [200, 409]);
  const retry = await post(p, e);
  assert.equal(retry.body.ok, true);
  assert.equal(upserts().length, 1);
  assert.equal(alerts().length, 1);
});

test("HighLevel save failure → 502 save_failed, save stays queued; visitor retry saves once, right away", async () => {
  const e = env();
  const p = wedding();
  mock.behavior.upsert = "fail";
  const r1 = await post(p, e);
  assert.equal(r1.status, 502);
  assert.equal(r1.body.code, "save_failed");
  assert.deepEqual(jobRows(e).map((j) => [j.kind, j.status]), [["save", "pending"]], "only the save is queued; no follow-ups");
  mock.behavior.upsert = "ok";
  const r2 = await post(p, e); // within the 1-minute backoff: the visitor's retry runs it immediately
  assert.equal(r2.status, 200);
  assert.equal(alerts().length, 1);
});

test("Turnstile enforced when configured; saved-ID replays skip it", async () => {
  const e = env({ TURNSTILE_SECRET_KEY: "secret" });
  const p = wedding({ turnstileToken: "" });
  assert.equal((await post(p, e)).body.code, "antispam");
  mock.behavior.turnstile = false;
  assert.equal((await post({ ...p, turnstileToken: "bad" }, e)).status, 403);
  mock.behavior.turnstile = true;
  assert.equal((await post({ ...p, turnstileToken: "good" }, e)).status, 200);
  assert.equal((await post({ ...p, turnstileToken: "" }, e)).status, 200);
  assert.equal(upserts().length, 1);
});

// ---- metadata / schema / helpers ----------------------------------------------------------
test("field resolution: live metadata and pinned snapshot agree; comments → Booking Comments", async () => {
  mock.behavior.meta = "fail";
  assert.equal((await post(wedding(), env())).status, 200);
  const live = resolveFields(META.customFields);
  const pinned = resolveFields(PINNED_FIELDS);
  assert.equal(Object.keys(live).length, 19);
  assert.deepEqual(live.requestedDj.picklistOptions, djOptions.map(([, name]) => name));
  assert.deepEqual(pinned.requestedDj.picklistOptions, live.requestedDj.picklistOptions);
  assert.equal(fieldValue(upserts()[0].body, djFieldId), undefined);
  assert.equal((await post(wedding({ inquiryVersion: 2, artist: "recommend" }), env())).status, 200);
  assert.equal(fieldValue(upserts()[1].body, djFieldId), "Help me choose a DJ");
  for (const slot of Object.keys(live)) assert.equal(pinned[slot].id, live[slot].id, slot);
  assert.equal(live.notes.id, "wRyrPFfvHjgfJvu0x32G");
});

test("runtime schema matches the migration file", async () => {
  const e = env();
  await post(wedding(), e);
  const viaMigration = makeD1({ migrate: true });
  for (const t of ["lead_submissions", "lead_jobs"]) {
    const cols = (raw) => raw.prepare(`PRAGMA table_info(${t})`).all().map((c) => [c.name, c.type, c.notnull, c.dflt_value, c.pk]);
    assert.deepEqual(cols(e.LEADS_DB.raw), cols(viaMigration.raw), t);
  }
  assert.equal(SCHEMA_SQL.length, 5);
});

test("normalizers + Eastern-time date rule", () => {
  assert.equal(normalizePhone("1 (954) 555 1234"), "+19545551234");
  assert.equal(normalizePhone("+44 20 7946 0958"), "+442079460958");
  assert.equal(normalizeTime("6:30 p. m."), "6:30 PM");
  assert.equal(normalizeTime("18:00"), "6:00 PM");
  assert.equal(normalizeTime("6:00"), "");
  assert.equal(todayInBusinessTz(new Date("2027-03-02T01:30:00Z")), "2027-03-01");
  const v = validateLead(wedding({ eventDate: "2027-03-01" }), { today: "2027-03-01" });
  assert.ok(!v.errors.some((x) => x.field === "eventDate"));
});

test("preview URLs reject inquiries and readiness checks before touching any bindings", async () => {
  const { onRequestGet, onRequestPost } = await import("../functions/api/lead.js");
  const bindings = new Proxy({}, { get() { throw new Error("preview touched a binding"); } });
  for (const host of ["staging.xpress.pages.dev", "a1b2c3d4.xpress.pages.dev", "staging.xpressdjs.com"]) {
    for (const [method, handle] of [["GET", onRequestGet], ["POST", onRequestPost]]) {
      const request = new Request(`https://${host}/api/lead`, { method });
      const res = await handle({ request, env: bindings });
      assert.equal(res.status, 403);
      assert.equal((await res.json()).code, "preview");
    }
  }
  assert.equal(mock.calls.length, 0);
});

test("undecided wedding details are recorded in the note without sending placeholders to HighLevel", async () => {
  const data = wedding({ inquiryVersion: 2, venuePending: true, guestsPending: true,
    venueName: "", venueCity: "", guests: "", artist: "atomic" });
  assert.equal((await post(data, env())).status, 200);
  const ids = resolveFields(PINNED_FIELDS);
  for (const key of ["guests", "venueName", "venueCity"]) {
    assert.ok(!upserts()[0].body.customFields.some(f => f.id === ids[key].id));
  }
  assert.match(notes()[0].body.body, /Venue: Still choosing/);
  assert.match(notes()[0].body.body, /Guests: Undecided/);
  assert.equal(alerts()[0].body.requestedDj, "DJ Atomic");
  assert.equal(validateLead({ ...data, guests: "0" }).ok, false);
  assert.equal(validateLead({ ...data, eventType: "Corporate Event" }).ok, true);
  assert.equal(validateLead({ ...data, inquiryVersion: 1, eventType: "Corporate Event" }).ok, false);
  assert.equal(validateLead({ ...data, venueCity: "Miami" }).ok, true);
});

test("neutral wedding role and service details reach the pinned HighLevel text fields", async () => {
  const data = wedding({ inquiryVersion: 2, relation: "I'm getting married",
    notes: "Interested in: Keychain station add-on\nNo DJ needed\nOutdoor reception", artist: "" });
  assert.equal((await post(data, env())).status, 200);
  const contact = upserts()[0].body;
  assert.equal(fieldValue(contact, "z2c8pTbP8aOIIHOJ7rp6"), data.relation);
  assert.equal(fieldValue(contact, "wRyrPFfvHjgfJvu0x32G"), data.notes);
  assert.equal(alerts()[0].body.requestedDj, "No preference yet");
});

test("service-only quotes never overwrite a returning contact's DJ or booking comments", async () => {
  const e = env();
  mock.behavior.upsertNew = false;
  const data = wedding({ inquiryVersion: 2, locale: "es", eventType: "Corporate Event",
    artist: "none", booth: "glam", service: "av", organization: "Sample Company",
    notes: "", venuePending: true, venueName: "", venueCity: "Miami", guestsPending: true, guests: "",
    smsConsent: false, preferredMethod: "Email", ceremony: true });
  const response = await post(data, e);
  assert.equal(response.status, 200);
  assert.equal(response.body.bookConsult, false);
  const fields = resolveFields(PINNED_FIELDS);
  for (const slot of ["requestedDj", "notes", "smsConsent", "venueName", "guests", "relation"]) {
    assert.equal(fieldValue(upserts()[0].body, fields[slot].id), undefined, slot);
  }
  const text = notes()[0].body.body;
  for (const line of ["No DJ needed", "Service: AV rentals and production",
    "Photo booth: Glam Black & White Booth", "Organization: Sample Company"]) {
    assert.ok(text.includes(line), line);
  }
  const a = alerts()[0].body;
  assert.equal(a.requestedDj, "");
  assert.equal(a.djRequirement, "No DJ needed");
  assert.equal(a.venueSummary, "Still choosing, Miami");
  assert.equal(a.guestSummary, "Undecided");
  assert.equal(a.startingRate, "");
  assert.equal(a.ceremonyCoverage, "");
  assert.equal(a.notes, "");
  assert.equal(a.requestSummary, "No DJ needed · Glam Black & White Booth · AV rentals and production · Sample Company");
  assert.equal(sourcePuts().length, 0);
});

test("booth and service IDs are checked server-side and never count against the comment limit", async () => {
  const p = wedding({ inquiryVersion: 2, booth: "station", artist: "none", organization: "stale",
    service: "cold-sparks", notes: "x".repeat(2000), requestedDj: "DJ Atomic", startingRate: "$50" });
  assert.equal((await post(p, env())).status, 200);
  const alert = alerts()[0].body;
  assert.equal(alert.organization, "");
  assert.equal(alert.service, "Cold sparks");
  assert.equal(alert.booth, "Keychain station add-on");
  assert.equal(alert.djRequirement, "No DJ needed");
  assert.equal(alert.startingRate, "");
  assert.equal(alert.notes, p.notes);
  assert.equal(fieldValue(upserts()[0].body, resolveFields(PINNED_FIELDS).notes.id), p.notes);
  for (const change of [{ service:"__proto__" }, { booth:"constructor" }, { service: ["av"] },
    { service:"", booth:"" }, { notes:p.notes+"x" }, { eventType:"Corporate Event", organization:"a".repeat(121) }]) {
    assert.equal((await post({ ...p, ...change }, env())).status, 422);
  }
  assert.equal(upserts().length, 1);
});

test("SMS checkbox order cannot change the permission a visitor grants", () => {
  const sms = resolveFields(PINNED_FIELDS).smsConsent;
  const option = sms.picklistOptions[0];
  const changed = { ...sms, picklistOptions: ["Different permission", option] };
  const optedIn = buildCustomFields({ smsConsent: true }, { smsConsent: changed });
  assert.deepEqual(fieldValue(optedIn, sms.id), [option]);
  for (const bad of [{ ...sms, picklistOptions: ["Different permission"] },
    { ...sms, dataType: "TEXT" }, { ...sms, id: "different-field" }]) {
    const result = buildCustomFields({ smsConsent: true }, { smsConsent: bad });
    assert.equal(fieldValue(result, bad.id), undefined);
    assert.ok(result.skipped.includes("smsConsent"));
  }
});

test("a changed HighLevel dropdown keeps the lead and flags the mapping for the team", async () => {
  const field = META.customFields.find(f => f.id === djFieldId);
  const original = field.picklistOptions;
  try {
    field.picklistOptions = ["Different option"];
    const r = await post(wedding({ inquiryVersion:2, artist:"atomic" }), env());
    assert.equal(r.status, 200);
    assert.equal(fieldValue(upserts()[0].body, djFieldId), undefined);
    assert.match(notes()[0].body.body, /Requested DJ: DJ Atomic/);
    assert.match(alerts()[0].body.mappingWarning, /requestedDj/);
    assert.equal(alerts()[0].body.requestedDj, "DJ Atomic");
  } finally {
    field.picklistOptions = original;
  }
});

test("completed inquiries refuse an S1 contact-write destination or the wrong location", async () => {
  for (const url of [OLD_S1_WEBHOOK, OLD_S1_WEBHOOK + "/?v=1",
    "https://services.leadconnectorhq.com/hooks/other/website/example",
    "http://external.example/alert"]) {
    const e = env({ LEAD_ALERT_WEBHOOK_URL: url, ALLOW_HTTP_ALERT_WEBHOOK: "1" });
    assert.equal((await get(e)).body.checks.alertWebhook, false);
    assert.equal((await post(wedding(), e)).status, 503);
    assert.equal(mock.calls.length, 0);
  }
  const e = env({ LEAD_ALERT_WEBHOOK_URL: "https://services.leadconnectorhq.com/hooks/loc_1/website/example" });
  assert.equal((await get(e)).body.checks.alertWebhook, true);
});

for (const locale of ["en", "es"]) {
  test("two-step " + locale + " SMS permission must match the form wording and an affirmative choice", async () => {
    const p = wedding({ inquiryVersion: 2, locale });
    const wrongLanguage = wedding({ locale: locale === "es" ? "en" : "es" });
    for (const change of [{ smsConsent: "true" }, { smsConsent: false }, { consentText: "" },
      { consentText: "unchecked" }, { consentText: wrongLanguage.consentText }]) {
      const result = await post({ ...p, ...change }, env());
      assert.equal(result.status, 422);
      assert.equal(result.body.errors[0].field, "smsConsent");
    }
    assert.equal(mock.calls.length, 0);
    const e = env();
    assert.equal((await post(p, e)).status, 200);
    assert.ok(notes()[0].body.body.includes(p.consentText));
    assert.equal(alerts()[0].body.smsConsentThisSubmission, "Yes");
    assert.equal(e.LEADS_DB.raw.prepare("SELECT consent_text FROM lead_submissions").get().consent_text, p.consentText);
  });

  test("returning " + locale + " wedding switches from SMS to email and DJs without inheriting consent", async () => {
    const e = env();
    const ids = resolveFields(PINNED_FIELDS);
    mock.behavior.contactId = "TEST_CONTACT";
    const p = wedding({ inquiryVersion: 2, locale, artist: "atomic", commLanguage: locale === "es" ? "Spanish" : "English" });
    assert.equal((await post(p, e)).body.bookConsult, true);
    mock.behavior.upsertNew = false;
    // Simulate a stale tab submitting the old checked value with the new email preference.
    const second = { ...p, submissionId: wedding().submissionId, artist: "drew", preferredMethod: "Email" };
    assert.equal((await post(second, e)).body.bookConsult, true);
    assert.equal((await post(second, e)).body.replay, true);
    assert.equal(notes().length, 2);
    assert.equal(upserts().length, 2);
    assert.deepEqual(alerts().map(a => [a.body.contactId, a.body.requestedDj, a.body.preferredMethod,
      a.body.smsConsentThisSubmission, a.body.deliveryId]), [
      ["TEST_CONTACT", "DJ Atomic", "SMS", "Yes", p.submissionId + ":alert"],
      ["TEST_CONTACT", "Drew Segura", "Email", "No", second.submissionId + ":alert"],
    ]);
    const first = upserts()[0].body, last = upserts()[1].body;
    assert.ok(fieldValue(first, ids.smsConsent.id));
    assert.equal(fieldValue(last, ids.smsConsent.id), undefined);
    assert.equal(fieldValue(last, ids.preferredMethod.id), "Email");
    assert.match(notes()[1].body.body, /SMS consent: box NOT ticked/);
    const row = e.LEADS_DB.raw.prepare("SELECT sms_consent, consent_text FROM lead_submissions WHERE id=?").get(second.submissionId);
    assert.deepEqual({ ...row }, { sms_consent: 0, consent_text: null });
    for (const body of [first, last]) {
      for (const key of ["assignedTo","dnd","dndSettings","tags"]) assert.ok(!(key in body));
    }
    assert.ok(mock.calls.every(c => c.url === ALERT_URL || /\/(customFields|contacts\/upsert|contacts\/TEST_CONTACT(\/notes)?)$/.test(new URL(c.url).pathname)));
  });
}

test("campaign is saved on a single note, never copied to contact preferences or the alert contract", async () => {
  const e=env();
  const lead=wedding({sourcePage:"https://xpressdjs.com/es/pricing/?notes=secret", attribution:{
    allowed:true, landing:"/djatomic/", source:"instagram", medium:"paid_social", campaign:"miami-weddings",
    content:"reel-01", article:"anita-abia-briza-on-the-bay", venue:"user input",artist:"atomic",
  }});
  assert.equal((await post(lead,e)).body.saved,true);
  const note=notes()[0].body.body;
  assert.match(note,/First visit in tab: instagram \/ paid_social/);
  assert.match(note,/Campaign: miami-weddings/);
  assert.match(note,/Article venue: briza-on-the-bay/);
  assert.equal(alerts()[0].body.sourcePage,"https://xpressdjs.com/es/pricing/");
  assert.doesNotMatch(JSON.stringify(mock.calls),/secret|user input/);
  assert.doesNotMatch(JSON.stringify([upserts(),alerts()]),/miami-weddings/);
  const again=await post({...lead,attribution:undefined,sourcePage:""},e);
  assert.equal(again.body.replay,true);
  assert.equal(again.body.bookConsult,true);
  assert.equal(notes().length,1);
  assert.equal((await post({...lead,venueCity:"Changed"},e)).body.bookConsult,false);
});

test("unsolicited context and external referrer data cannot enter an inquiry",async()=>{
  const p=wedding({sourcePage:"https://xpressdjs.com/pricing/?secret=abc",
    attribution:{allowed:false,landing:"/pricing/",source:"instagram",campaign:"weddings"}});
  assert.equal((await post(p,env())).body.saved,true);
  assert.doesNotMatch(notes()[0].body.body,/pricing|First visit|instagram/i);
  assert.equal(alerts()[0].body.sourcePage,"");
  assert.equal(sourcePuts()[0].body.source,"Website — Check Availability");
});
