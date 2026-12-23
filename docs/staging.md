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
