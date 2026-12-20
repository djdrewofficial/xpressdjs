import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const path of ["/", "/es/"]) {
  test(`wedding photos and the date handoff on ${path}`, async ({ page }) => {
    await page.goto(path);
    const consent = page.locator(".consent-region");
    if (await consent.isVisible()) await consent.locator("button").last().click();
    const gallery = page.locator(".w-hero .w-slides");
    await expect(page.locator(".w-slides")).toHaveCount(1);
    await expect(gallery.locator("img")).toHaveCount(6);
    await expect(gallery.locator("img").first()).toHaveAttribute("fetchpriority", "high");
    const headline = page.locator(".w-hero h1");
    if (path === "/") await expect(headline).toHaveText("The ultimate wedding experience");
    const titlePosition = await headline.boundingBox();
    await expect(gallery.locator("[data-play]")).toHaveAttribute("aria-label", /Play slideshow|Reproducir fotos/);
    const credit = gallery.locator('figure[aria-hidden="false"] .credit a');
    await expect(credit).toHaveAttribute("href", /amarena\.productions/);
    await gallery.locator('[data-change="1"]').click();
    await expect(credit).toHaveText("@gcmediamiami");
    await expect(gallery.locator(".credit a:visible")).toHaveCount(1);
    await page.keyboard.press("ArrowLeft");
    await expect(credit).toHaveText("@amarena.productions");
    expect(await headline.boundingBox()).toEqual(titlePosition);
    await expect(page.locator(".w-actions a").last()).toHaveAttribute("href", "#djs");
    await expect(page.locator("#djs .rate")).toHaveCount(5);
    await expect(page.locator("#djs .rate").first()).toContainText("$2,750");

    const form = page.locator(".date-check-full");
    const date = new Date();
    const nextYear = (date.getFullYear() + 1) + "-09-30";
    await form.locator("[data-event-date]").fill(nextYear);
    await form.locator("[data-venue]").fill("Example Hall");
    await form.locator("[data-first]").fill("Test");
    await form.locator("[data-email]").fill("test@example.org");
    await form.locator("button").click();
    await expect(page).toHaveURL(new URL(path + "check-availability/", page.url()).href);
    await expect(page.locator("#eventDate")).toHaveValue(nextYear);
    await expect(page.locator("#eventType")).toHaveValue("Wedding");
    await expect(page.locator("#venueName")).toHaveValue("Example Hall");
    await expect(page.locator("#firstName")).toHaveValue("Test");
    await expect(page.locator("#email")).toHaveValue("test@example.org");
  });
}

test("the mobile hero rotates automatically and pauses on swipe", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator(".w-hero");
  const credit = hero.locator('figure[aria-hidden="false"] .credit a');
  await expect(hero.locator("[data-play]")).toHaveAttribute("aria-label", "Pause slideshow");
  await expect(credit).toHaveText("@gcmediamiami");
  await hero.evaluate((element) => {
    const touch = (clientX) => new Touch({ identifier: 1, target: element, clientX, clientY: 140 });
    element.dispatchEvent(new TouchEvent("touchstart", { touches: [touch(300)] }));
    element.dispatchEvent(new TouchEvent("touchend", { changedTouches: [touch(70)] }));
  });
  await expect(credit).toHaveText("Romina Raggio Photography");
  await expect(hero.locator("[data-play]")).toHaveAttribute("aria-label", "Play slideshow");
});
