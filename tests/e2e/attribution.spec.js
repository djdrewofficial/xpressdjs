import { test, expect } from "@playwright/test";

test.use({ viewport:{width:320, height:740}, serviceWorkers:"block", reducedMotion:"reduce" });

async function sandbox(page, replay = false) {
  const leads = [], external = [];
  await page.context().route("**/*", route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.pathname === "/api/lead") {
      const payload = req.postDataJSON();
      leads.push(payload);
      return route.fulfill({json:{ok:true, saved:true, submissionId:payload.submissionId, bookConsult:true, replay}});
    }
    if (url.hostname === "127.0.0.1" && req.method() === "GET") return route.continue();
    external.push(url.hostname);
    return route.abort();
  });
  return {leads, external};
}

async function analytics(page, enable) {
  const customize = page.locator("[data-consent-customize]");
  await (await customize.isVisible() && enable ? customize : page.locator("[data-consent-open]")).click();
  await page.locator("[data-consent-analytics]").setChecked(enable);
  await page.locator("[data-consent-save]").click();
}

async function sendSample(page) {
  await page.locator("#eventDate").fill((new Date().getFullYear()+1)+"-06-22");
  await page.locator("#grp-relation input").first().check();
  await page.locator("#venuePending").check();
  await page.locator("#guestsPending").check();
  const next=page.locator('[data-nav="next"]');
  await next.click();
  await page.locator("#firstName").fill("Test");
  await page.locator("#lastName").fill("Guest");
  await page.locator("#email").fill("test@example.com");
  await page.locator("#phone").fill("9545550178");
  await next.click();
  await expect(page.locator("#staging-result, #form-success").first()).toBeVisible();
}

const visit = page => page.evaluate(() => sessionStorage.getItem("xe-visit"));
const tagged = "?utm_source=instagram&utm_medium=paid_social&utm_campaign=miami-weddings&utm_content=reel-01&email=private@example.com&gclid=private";
for (const prefix of ["/","/es/"]) {
  test("consented campaign and story survive navigation without contact data " + prefix, async ({page}) => {
    const {leads,external} = await sandbox(page);
    const story = prefix + "wedding-blog/anita-abia-briza-on-the-bay/";
    await page.goto(story+tagged);
    expect(await visit(page)).toBeNull();
    await analytics(page,true);
    expect(await visit(page)).not.toMatch(/private|email|gclid/);
    const config = await page.evaluate(()=>window.dataLayer?.find(e=>e[0]==="config")?.[2]);
    if (config) {
      expect(config).toMatchObject({campaign_source:"instagram",campaign_medium:"paid_social",
        campaign_name:"miami-weddings",campaign_content:"reel-01",page_location:new URL(page.url()).origin+story});
      expect(JSON.stringify(config)).not.toMatch(/private|email|gclid/);
    }
    await page.goto(prefix+"pricing/?utm_source=google");
    await page.goto(prefix+"djatomic/?notes=private");
    await page.locator('a[href*="check-availability"][href*="artist=atomic"]').first().click();
    await page.waitForURL(/check-availability/);
    await sendSample(page);
    if (await page.locator("#staging-result").count()) {
      await expect(page.locator("#preview-campaign")).toHaveText("instagram · paid_social · miami-weddings · reel-01");
      await expect(page.locator("#preview-landing")).toHaveText(story);
      await expect(page.locator("#preview-article")).toHaveText("anita-abia-briza-on-the-bay");
      expect(leads).toHaveLength(0);
      expect(external.filter(x=>!/^(fonts.googleapis.com|fonts.gstatic.com)$/.test(x))).toEqual([]);
      expect(await page.evaluate(()=>window.dataLayer)).toBeUndefined();
    } else {
      expect(leads).toHaveLength(1);
      expect(leads[0].sourcePage).toBe("https://xpressdjs.com"+prefix+"djatomic/");
      expect(leads[0].attribution).toMatchObject({source:"instagram",medium:"paid_social",campaign:"miami-weddings",
        landing:story,artist:"atomic",venue:"briza-on-the-bay"});
      const events = await page.evaluate(()=>window.dataLayer.map(e=>Array.from(e)));
      expect(JSON.stringify(events)).not.toMatch(/@|9545550178|private|Guest|gclid|submissionId/);
      const lead = events.filter(e=>e[1]==="generate_lead");
      expect(lead).toHaveLength(1);
      expect(lead[0][2]).toMatchObject({artist_choice:"atomic",viewed_artist:"atomic",story_venue:"briza-on-the-bay",entry_source:"instagram"});
      expect(events.filter(e=>e[1]==="consult_offered")).toHaveLength(1);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
}
test("declined analytics and withdrawal remove attribution, including after a language switch", async ({page}) => {
  const {leads}=await sandbox(page);
  await page.goto("/djs/"+tagged);
  await analytics(page,true);
  await page.goto("/es/check-availability/");
  expect(await visit(page)).toContain("instagram");
  await analytics(page,false);
  await expect.poll(()=>visit(page)).toBeNull();
  await page.goto("/check-availability/"+tagged);
  await sendSample(page);
  expect(await visit(page)).toBeNull();
  if (leads.length) {
    expect(leads[0].attribution).toBeUndefined();
    expect(leads[0].sourcePage).toBeUndefined();
  } else await expect(page.locator("#preview-campaign")).toBeHidden();
});
test("expired visit resets and saved replays do not count as conversions", async ({page}) => {
  const {leads}=await sandbox(page,true);
  await page.goto("/"+tagged);
  await analytics(page,true);
  await page.evaluate(()=>{
    const v=JSON.parse(sessionStorage.getItem("xe-visit"));
    sessionStorage.setItem("xe-visit",JSON.stringify({...v,at:Date.now()-31*60*1000}));
  });
  await page.goto("/check-availability/?utm_source=google&utm_medium=cpc");
  expect(await visit(page)).not.toContain("instagram");
  await sendSample(page);
  if (leads.length) {
    expect(leads[0].attribution.source).toBe("google");
    const events=await page.evaluate(()=>window.dataLayer.map(e=>e[1]));
    expect(events).not.toContain("generate_lead");
    expect(events).not.toContain("consult_offered");
  } else await expect(page.locator("#preview-campaign")).toHaveText("google · cpc");
});

test("footer choices stay reachable on narrow phones", async ({page}) => {
  await sandbox(page);
  await page.goto("/es/djs/");
  await page.locator("[data-consent-open]").click();
  await expect(page.locator("[data-consent-analytics]")).toBeVisible();
});

test("a pending retry drops campaign fields if the tab loses permission", async ({page}) => {
  const {leads} = await sandbox(page);
  await page.goto("/check-availability/"+tagged);
  await analytics(page,true);
  if (await page.locator("#staging-result").count()) {
    await sendSample(page);
    expect(leads).toHaveLength(0);
    return;
  }
  let original;
  await page.route("**/api/lead", async route => {
    original = route.request().postDataJSON();
    await page.evaluate(()=>localStorage.removeItem("xe-consent"));
    await route.fulfill({status:409,json:{code:"in_progress"}});
  }, {times:1});
  await sendSample(page);
  expect(original.attribution.source).toBe("instagram");
  expect(leads).toHaveLength(1);
  expect(leads[0].submissionId).toBe(original.submissionId);
  expect(leads[0].attribution).toBeUndefined();
  expect(leads[0].sourcePage).toBeUndefined();
  expect(await visit(page)).toBeNull();
});
