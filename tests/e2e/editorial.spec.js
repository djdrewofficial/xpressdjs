import {test,expect} from "@playwright/test";

test.use({reducedMotion:"reduce", viewport:{width:390,height:844}});

async function visit(page, path) {
  await page.goto(path);
  const banner=page.locator(".consent-region");
  if (await banner.isVisible()) await banner.locator("button").last().click();
}

for (const lang of ["/","/es/"]) {
  test("Open the journal, search and read a wedding " + lang, async ({page})=>{
    await visit(page,lang+"about-xpress-entertainment/");
    await expect(page.locator(".frames .ed-photo")).toHaveCount(3);
    for (const photo of await page.locator(".ed-photo").all()) {
      await expect(photo).toBeVisible();
      await expect(photo.locator(".credit a")).toBeVisible();
    }
    await page.locator(".burger").click();
    await page.locator(".nav-more summary").click();
    await page.locator('.nav-more a[href$="/wedding-blog/"]').click();
    await expect(page.locator(".ed-tiles .photo-link")).toHaveCount(3);
    await page.locator(".finder select").selectOption("Music Tips");
    const guides=page.locator("[data-guide]:visible");
    expect(await guides.count()).toBeGreaterThan(1);
    await page.locator(".finder input").fill("zzzz0000");
    await expect(guides).toHaveCount(0);
    await page.locator(".finder input").fill("");
    await page.locator('.photo-link[href*="anita-abia"]').click();
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content","article");
    await expect(page.locator(".article-copy")).toContainText("Leo Photographer");
    await expect(page.locator(".ending .primary")).toHaveAttribute("href","/check-availability/?artist=atomic");
  });
  test("Booth galleries and inquiry preferences " + lang, async ({page})=>{
    for (const [path,key] of [["glam-booth","glam"],["keychain-photo-booth-station","keychain"]]){
      await visit(page,lang+path+"/");
      if(key==="keychain"){
        const choice=page.locator('.sample input').nth(2);
        await choice.check();
        await expect(choice).toBeChecked();
      }
      await page.locator(".gallery-card").click();
      await page.keyboard.press("ArrowRight");
      await expect(page.locator(".gallery-modal-title")).toContainText("2 / 10");
      await page.keyboard.press("Escape");
      await expect(page.locator(".gallery-card")).toBeFocused();
      await page.locator(".studio .primary").click();
      await expect(page.locator("#booth")).toHaveValue(key);
      await expect(page.locator("#notes")).toHaveValue("");
    }
  });
  test("Corporate inquiry and desktop menu " + lang, async ({page})=>{
    await page.setViewportSize({width:1024,height:900});
    await visit(page,lang+"services/");
    await page.locator(".nav-more summary").click();
    await page.keyboard.press("Escape");
    await expect(page.locator(".nav-more summary")).toBeFocused();
    await page.locator(".nav-more summary").click();
    await page.locator('.nav-more a[href$="/corporate-events/"]').click();
    await page.locator('main header a[href$="/services/av-rentals/"]').click();
    await page.locator(".home-nav .primary").click();
    await expect(page.locator("#eventType")).toHaveValue("Corporate Event");
  });
}
