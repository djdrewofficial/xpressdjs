import { expect, test } from "@playwright/test";
import { consultUrl } from "../../lib/lead/booking-url.js";
import { consentText } from "../../lib/lead/sms-consent.js";

test.use({ reducedMotion: "reduce", viewport: { width: 360, height: 800 }, serviceWorkers: "block" });

// Intercept everything except local static content. No CRM or calendar traffic.
async function isolated(page) {
  const activity = { leads: [], frames: [], scripts: [], response: {} };
  await page.context().route("**/*", async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.pathname === "/api/lead") {
      const lead = req.postDataJSON();
      activity.leads.push(lead);
      return route.fulfill({ json: { ok:true, saved:true, submissionId:lead.submissionId,
        bookConsult:true, ...activity.response } });
    }
    if (url.href === consultUrl) {
      activity.frames.push({ url:url.href, referer:req.headers().referer });
      return route.fulfill({ contentType:"text/html", body:"<p>Offline calendar</p>" });
    }
    if (url.hostname === "link.msgsndr.com") {
      activity.scripts.push(url.pathname);
      return route.fulfill({ contentType:"application/javascript", body:"" });
    }
    if (["127.0.0.1","localhost","[::1]"].includes(url.hostname) && req.method() === "GET") return route.continue();
    return route.abort();
  });
  return activity;
}

async function reachContact(page, prefix) {
  await page.goto(prefix + "check-availability/?artist=atomic");
  const decline = page.getByRole("button", { name:/^(Decline|Rechazar)$/ });
  if (await decline.isVisible()) await decline.click();
  await page.locator("#eventDate").fill((new Date().getFullYear()+1) + "-06-15");
  await page.locator("#grp-relation input").first().check();
  await page.locator("#venuePending").check();
  await page.locator("#guestsPending").check();
  const submit = page.locator('[data-nav="next"]');
  await submit.click();
  await page.locator("#firstName").fill("Sample");
  await page.locator("#lastName").fill("Guest");
  await page.locator("#email").fill("sample@example.com");
  await page.locator("#phone").fill("3055550199");
  return { submit, preview: !!await page.locator("#staging-result").count() };
}

for (const lang of ["en","es"]) {
  const es = lang === "es";
  const prefix = es ? "/es/" : "/";
  test("both policy pages explain explicit SMS opt-in " + lang, async ({page}) => {
    await isolated(page);
    for (const slug of ["privacy-policy/", "terms-of-service/"]) {
      await page.goto(prefix + slug);
      const legal = page.locator("main .wrap.legal");
      await expect(legal).toContainText(es ? "por sí solo no te suscribe" : "alone does not sign you up");
      await expect(legal).toContainText(es ? "elige SMS y marca la casilla" : "choose Text me and check the SMS consent box");
      for (const key of ["STOP","HELP"]) await expect(legal).toContainText(key);
    }
  });

  for (const method of ["Email", "SMS"]) {
    test("wedding consultation and explicit consent " + lang + " " + method, async ({page}) => {
      const activity = await isolated(page);
      const { submit, preview } = await reachContact(page, prefix);
      expect(activity.frames).toHaveLength(0);
      const opt = page.locator("#smsConsent");
      await expect(page.locator('[name=preferredMethod][value=Email]')).toBeChecked();
      await expect(opt).toBeDisabled();
      const phone = page.locator("#phone");
      await phone.fill("555");
      await submit.click();
      await expect(phone).toHaveAttribute("aria-describedby","form-error phone-hint");
      await phone.fill("3055550199");
      await expect(phone).toHaveAttribute("aria-describedby","phone-hint");
      await page.locator('[name=preferredMethod][value=SMS]').check();
      await expect(opt).not.toBeChecked();
      await expect(page.locator("#sms-permission span")).toHaveText(consentText[lang]);
      await submit.click();
      await expect(opt).toHaveAttribute("aria-invalid","true");
      expect(activity.leads).toHaveLength(0);
      await opt.check();
      if (method === "Email") {
        await page.locator('[name=preferredMethod][value=Email]').check();
        await expect(opt).not.toBeChecked();
        await expect(opt).toBeDisabled();
      }
      await submit.click();
      const result = page.locator(preview ? "#staging-result" : "#form-success");
      await expect(result).toBeVisible();
      await expect(result.locator(".consult-next")).toContainText("Google Meet");
      await expect(result.locator(".consult-next")).toContainText("20");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
      if (preview) {
        await expect(page.locator("#preview-contact")).toHaveText((es ? "Spanish" : "English")+" · "+method);
        await expect(page.locator("#preview-sms")).toHaveText(method === "SMS" ? "Yes" : "No");
        await expect(page.locator(".test-receipt")).toBeVisible();
        await expect(page.locator("iframe, .booking-fallback")).toHaveCount(0);
        expect([activity.leads,activity.frames,activity.scripts]).toEqual([[],[],[]]);
      } else {
        expect(activity.leads).toHaveLength(1);
        expect(activity.leads[0]).toMatchObject({ preferredMethod:method, smsConsent:method==="SMS",
          consentText:method==="SMS" ? consentText[lang] : "", commLanguage:es ? "Spanish" : "English" });
        await expect(page.locator("#booking-embed iframe")).toHaveAttribute("src",consultUrl);
        await expect(page.locator(".booking-fallback")).toHaveAttribute("href",prefix+"consult/");
        await expect.poll(() => activity.frames.length).toBe(1);
        expect(activity.frames[0].referer).toBeUndefined();
        await expect.poll(() => activity.scripts).toEqual(["/js/form_embed.js"]);
      }
    });
  }

  test("localized consultation page uses only the video calendar or stays offline " + lang, async ({page}) => {
    const activity = await isolated(page);
    await page.goto(prefix+"consult/");
    await expect(page.locator("html")).toHaveAttribute("lang",lang);
    await expect(page.locator("main")).toContainText(es ? "no reserva" : "doesn’t reserve");
    const preview = await page.getByText(/Booking is disabled|reservas están desactivadas/).count();
    await expect(page.locator(".booking-embed iframe")).toHaveCount(preview ? 0 : 1);
    expect(activity.frames).toEqual(preview ? [] : [{url:consultUrl,referer:undefined}]);
    expect(activity.scripts).toEqual(preview ? [] : ["/js/form_embed.js"]);
    expect(activity.leads).toHaveLength(0);
    expect(await page.evaluate(() => JSON.parse(document.getElementById("xe-consent-config").textContent).replay)).toBe(false);
  });
}

test("an unconfirmed, mismatched or ineligible save does not open the calendar", async ({page}) => {
  const activity = await isolated(page);
  const { submit, preview } = await reachContact(page,"/");
  if (preview) {
    await expect(page.locator("#booking-embed, .booking-fallback")).toHaveCount(0);
    return;
  }
  for (const response of [{ saved:false }, { submissionId:"unrelated" }]) {
    activity.response = response;
    await submit.click();
    await expect(page.locator("#form-error")).toBeVisible();
    await expect(page.locator("#email")).toHaveValue("sample@example.com");
    expect(activity.frames).toHaveLength(0);
  }
  activity.response = { bookConsult:false };
  await submit.click();
  await expect(page.locator("#form-thanks")).toBeVisible();
  await expect(page.locator("#booking-embed, .booking-fallback")).toHaveCount(0);
  expect(new Set(activity.leads.map(l=>l.submissionId)).size).toBe(1);
  expect(activity.frames).toHaveLength(0);
});

test("a slow calendar keeps the localized fallback and never resubmits", async ({ page }) => {
  const activity = await isolated(page);
  const { submit, preview } = await reachContact(page, "/es/");
  if (preview) {
    await submit.click();
    await expect(page.locator(".consult-next")).toContainText("desactivado");
    expect(activity.leads).toHaveLength(0);
    return;
  }
  await page.clock.install();
  let release;
  const hold = new Promise(resolve => { release = resolve; });
  await page.route(consultUrl, async r => {
    await hold;
    await r.fulfill({ contentType:"text/html", body:"<p>Offline calendar</p>" });
  });
  try {
    await submit.click();
    await expect(page.locator("#booking-embed iframe")).toHaveCount(1);
    await expect(page.locator(".booking-fallback")).toHaveAttribute("href","/es/consult/");
    await page.clock.fastForward(16000);
    await expect(page.locator("#booking-slow")).toBeVisible();
  } finally {
    release();
  }
  await expect(page.locator("#booking-slow")).toBeHidden();
  await expect(page.locator(".booking-fallback")).toBeVisible();
  expect(activity.leads).toHaveLength(1);
});
