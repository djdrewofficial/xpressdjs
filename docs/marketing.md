# Search and campaign measurement

## Preview safely
Build with `CF_PAGES_BRANCH=staging npm run build`. Cloudflare staging uses noindex on every HTML page and disables the live analytics IDs, booking embeds and lead endpoint. Do not submit the preview sitemap to search engines. Its links point to the future production pages.

Open this sample in a new tab. In the footer, open Privacy choices and select Analytics while still on the tagged page. Follow DJ Atomic's availability link and finish the preview with fictional details. The receipt should show instagram, paid_social, miami-weddings, reel-01 and /djatomic/. Repeat with Analytics off and the campaign rows should disappear.

https://staging.xpress.pages.dev/djatomic/?utm_source=instagram&utm_medium=paid_social&utm_campaign=miami-weddings&utm_content=reel-01

## Campaign labels
Use lowercase utm_source, utm_medium, utm_campaign and utm_content on external links only. For example, use instagram / paid_social / miami-weddings / reel-01 or google / cpc / palm-beach-weddings / ad-02. Keep each campaign and creative label to eight approved words or fewer and up to 60 characters. Use hyphens or underscores. One number of one or two digits or a year from 2000 to 2099 is allowed. The complete vocabulary and referral host mapping are in lib/lead/attribution.js. Add tests when introducing labels, published posts or routes.

The first eligible page after analytics consent starts the visit. One tab remembers the source, medium, campaign, creative and entry path for 30 minutes after the latest page visit. Later pages can update the last viewed article and featured DJ. Story venue is derived from a published article. The event venue and requested DJ stay separate. A hidden referrer may appear as direct. Declined visits have no campaign, so counts cover only a subset of inquiries.

Use public campaign labels only. No client details, search terms, click identifiers or dynamic URL templates. The application validates these dimensions in both browser and lead handler. It strips the query and fragment from the page location sent in GA configuration. This does not control server access logs or third-party tools' own collection. Do not put customer details in links.

## After separate launch approval
1. Verify live canonical URLs, hreflang and robots on both languages. Submit only https://xpressdjs.com/sitemap.xml in Search Console. Keep Phil and ReRe's standalone English and Spanish profiles accessible by link and excluded from search. Monitor indexing and search traffic by landing page.
2. Check GA4 DebugView and register event-scoped custom dimensions as needed. Entry information uses entry_source, entry_medium, entry_campaign, entry_content and landing_path. Content uses assisted_article, story_venue and viewed_artist. Form events use artist_choice, event_group, language and intent where applicable. Use the entry dimensions for this custom attribution model. Google's native traffic attribution may differ. Review automatic page, URL and form collection in GA4 before enabling reporting.
3. Compare artist_profile_click, availability_click, form_start, form_step_two and generate_lead. Only count generate_lead as an inquiry conversion. It requires the server to confirm a new save. A replay, preview, click or consult_offered is not a new lead or a confirmed appointment. Reconcile against saved CRM records since browsers may block measurement or lose a success response.
4. Verify campaign details in the HighLevel inquiry note using an authorized controlled test. Contact source still uses the previous Xpress page only on new contacts. Existing source, channel permissions and the staff alert schema stay unchanged. Campaign attribution does not authorize outreach. Treat these labels as self-reported information, never routing or permission instructions.
