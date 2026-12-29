# Staging

Cloudflare Pages project `xpress` serves the latest successful build of the
`staging` branch at https://staging.xpress.pages.dev/. Production uses `main`.
The preview address is public. Use fictional data and keep private material out
of preview builds.

- Merge the latest `main` into `staging` to catch up, then push changes to
  `staging`. Check the Cloudflare Pages result on the commit. A failed build
  leaves the previous preview in place.
- Confirm the staging label on both language homepages. Check Availability
  validates inputs and finishes locally. The confirmation shows the DJ requirement and quote details in English for
  both languages. “No DJ needed” leaves the contact dropdown unchanged. Only the visitor’s own
  words go in Booking Comments. This preview uses the shared option
  list and sends nothing to HighLevel.
  The calendar pages show a disabled message. Phone, email and external links
  still go to real destinations.
- Open a separate pull request to `main` for approved changes. Merging into
  `main` deploys production. To undo a staging change, revert it on `staging`.

## Local checks

Run `npm ci`, `npm test`, `CF_PAGES_BRANCH=staging npm run build`, then
`npm run preview`. The build disables tracking IDs and booking widgets and adds
a noindex directive. The normal build uses the live configuration.

Astro preview only serves static files. On Cloudflare, the lead function also
blocks GET and POST on branch and deployment subdomains of `xpress.pages.dev`
and on `staging.xpressdjs.com`. GET /api/lead should return HTTP 403 with
code `preview`. The custom hostname would need a separate Cloudflare mapping.

## HighLevel release checks

1. Confirm the seven Requested DJ choices and the Booking Comments field against the [alert contract](lead-alert-contract.md).
   Keep Assigned DJ, the original comments and historical partner and timing data untouched.
2. Review the existing completed inquiry workflow in Xpress. Check its contact lookup, repeat filter,
   internal notifications and ownership. Confirm it can handle pending guest counts, undecided venues,
   email-only inquiries and service-only requests. Keep consultation bookings separate.
3. Before an approved rollout, record the current Pages and scheduled Worker releases for rollback.
   Deploy the compatible `xpress-lead-alerts` Worker from the same commit first. It shares the
   contact mapping and alert code with Pages but has a separate deployment. Keep its D1 database
   binding and retry schedule in place. A staging build never requires a production Worker change.
4. After approval, verify a controlled email-only inquiry through the real site. Confirm the contact
   and note in HighLevel, the alert run, both internal notifications and the correct calendar behavior.
   Check retry counts without exposing customer details. A public readiness check alone cannot
   verify the token’s scopes, CRM field definitions or notification delivery.

## Inquiry and consultation rehearsal

The public staging confirmation shows the selected language, reply method and
this inquiry's SMS choice in the CRM's English labels. The old private runner
bridge has been removed. Sample contact details stay in the tab. Never add a
webhook address or CRM token to a client build. Keep live calendars, real email,
texts, app alerts and lead agents disconnected during a silent rehearsal.

Run `tests/e2e/consultation.spec.js` against both local builds using Playwright.
The test intercepts the API and calendar requests. It checks both languages,
email, SMS opt-in, invalid and unmatched save responses, a slow calendar, and
the Spanish backup page. The preview variant checks that the booking iframe
and lead requests stay absent. The normal build exercises the booking handoff
with a stand-in for the external widget. Neither creates a real appointment.

Before an approved release:

- The website owns the contact save and inquiry note. Keep both test-only
  actions disabled in the staff alert draft. Never enable all actions at once.
  Verify staff recipients, forwarding rules, ownership and contact lookup by ID.
  Keep the agent inbox out of both success and exception paths.
- For both Pages and the retry Worker, select the same reviewed staff alert
  endpoint. The route check rejects a matching legacy S1 endpoint if configured
  and a mismatched HighLevel location. It cannot identify the recipients behind
  a valid URL. A draft may accept a sample even when nothing executes.
- A form submission, calendar view or reschedule link click cannot mark a
  consultation booked. Verify a confirmed video appointment, staff booking,
  reschedule and cancellation in an isolated calendar before trusting reminders.
- Check the latest inquiry preference, applicable consent and channel DND before
  any future reminders or cancellations. A saved historic opt-in alone is
  insufficient. A retry must keep its original inquiry and delivery IDs.
  A second inquiry must have a new ID even when the contact matches.
- Keep real appointments and outbound tests separate from the preview. Confirm
  one current meeting link, correct time zone and language, no duplicate
  confirmations, and no reminders for old times or cancelled appointments.
