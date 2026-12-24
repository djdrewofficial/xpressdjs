import { test, expect } from "@playwright/test";

test.use({ reducedMotion:"reduce", viewport:{ width:390, height:844 } });

async function open(page, path) {
  await page.goto(path);
  const banner = page.locator(".consent-region");
  if (await banner.isVisible()) await banner.locator("button").last().click();
  await expect(page.locator(".home-nav a[aria-current=page]")).toHaveAttribute("href", path);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
}

for (const lang of ["/", "/es/"]) {
  const booths = lang + "south-florida-photo-booth-rental/";
  test("Review excerpts, films and artist choice " + lang, async ({ page }) => {
    await page.route(/youtube/, r => r.fulfill({contentType:"text/html",body:""}));
    await open(page,lang+"reviews/");
    await expect(page.locator(".planners figcaption")).toHaveCount(2);
    await expect(page.locator(".sources a")).toHaveCount(2);
    await expect(page.locator(".voices .credit a")).toHaveCount(3);
    await expect(page.locator(".video-modal iframe")).toHaveCount(0);
    for (const artist of ["drew","atomic"]) {
      const block = page.locator("#"+artist);
      await block.locator("summary").click();
      await expect(block.locator("blockquote:visible")).toHaveCount(3);
      await block.locator(".live-play").click();
      await expect(page.locator(".video-modal iframe")).toHaveAttribute("src", /youtube-nocookie/);
      await page.keyboard.press("Escape");
      await expect(block.locator(".live-play")).toBeFocused();
      await expect(block.locator(".home-btn")).toHaveAttribute("href",lang+"check-availability/?artist="+artist);
    }
    await page.locator("#atomic .home-btn").click();
    await expect(page.locator("#artist")).toHaveValue("atomic");
  });

  test("Booth examples, prices and editable inquiry " + lang, async ({page}) => {
    await open(page,booths);
    await expect(page.locator("#lux strong")).toContainText("$970");
    await expect(page.locator("#glam strong")).toContainText("$1,670");
    await expect(page.locator("[id^=gsrc-] img")).toHaveCount(44);
    for (const tile of await page.locator(".gallery-card").all()) {
      await tile.click();
      const photo = page.locator(".gallery-current");
      await expect(page.locator(".gallery-modal-close")).toBeFocused();
      await expect(photo).toHaveAttribute("src", /-01.jpg$/);
      await page.keyboard.press("ArrowRight");
      await expect(photo).toHaveAttribute("src", /-02.jpg$/);
      await expect(page.locator(".gallery-modal-title")).toContainText("2 / ");
      await expect.poll(() => photo.evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
      await page.keyboard.press("Escape");
      await expect(tile).toBeFocused();
    }
    await page.locator("#lux .feature-link").click();
    const notes=page.locator("#notes");
    await expect(page.locator("#booth")).toHaveValue("lux");
    await expect(notes).toHaveValue("");
    await page.locator("#artist").selectOption("drew");
    await notes.fill("Outdoor reception");
    await open(page,booths);
    await page.locator("#glam .feature-link").first().click();
    await expect(page.locator("#booth")).toHaveValue("glam");
    await expect(notes).toHaveValue("Outdoor reception");
    await expect(page.locator("#artist")).toHaveValue("drew");
    await page.reload();
    await expect(page.locator("#booth")).toHaveValue("glam");
    await expect(notes).toHaveValue("Outdoor reception");
    await page.goto(lang+"check-availability/?booth=invalid");
    await expect(page.locator("#booth")).toHaveValue("glam");
    await expect(notes).toHaveValue("Outdoor reception");
  });

  test("App downloads, web sign-in and keyboard walkthrough " + lang, async ({page}) => {
    await open(page,lang+"vibo/");
    await expect(page.locator(".stores a").first()).toHaveAttribute("href", /id6788780432/);
    await expect(page.locator(".stores a").last()).toHaveAttribute("href", /com.xpressentertainment.client/);
    await expect(page.locator(".launch .feature-link")).toHaveAttribute("href","https://xos.xpressdjs.com/portal");
    await page.locator("#view-0").focus();
    for (const screen of ["music","timeline","planning-questions","first-dance"]) {
      const shot = page.locator(".sample:visible img");
      await expect(shot).toHaveAttribute("src",new RegExp(screen+"\\.webp$"));
      await shot.scrollIntoViewIfNeeded();
      await expect.poll(() => shot.evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
      await page.keyboard.press("ArrowRight");
    }
    await expect(page.locator("#view-0")).toBeChecked();
    await page.locator('[for="view-2"]').click();
    await expect(page.locator(".screen-2")).toBeVisible();
    await expect(page.locator(".story .credit a")).toHaveText("GC Media Miami");
    await page.locator(".support summary").first().click();
    await expect(page.locator(".support details[open] p")).toBeVisible();
  });
}
