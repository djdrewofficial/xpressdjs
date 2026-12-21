# Staging

Cloudflare Pages project `xpress` serves the latest successful build of the
`staging` branch at https://staging.xpress.pages.dev/. Production uses `main`.
The preview address is public. Use fictional data and keep private material out
of preview builds.

- Merge the latest `main` into `staging` to catch up, then push changes to
  `staging`. Check the Cloudflare Pages result on the commit. A failed build
  leaves the previous preview in place.
- Confirm the staging label on both language homepages. Check Availability
  validates inputs and finishes locally. The confirmation shows the English
  Requested DJ value for both languages. This preview uses the shared option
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
