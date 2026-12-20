import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const path of ["/", "/es/"]) {
  test(`wedding photos and the date handoff on ${path}`, async ({ page }) => {
    await page.goto(path);
    const consent = page.locator(".consent-region");
    if (await consent.isVisible()) await consent.locator("button").last().click();
    const gallery = page.locator(".w-slides");
    await expect(page.locator(".w-hero img")).toHaveCount(1);
    await expect(page.locator(".w-hero .credit a")).toHaveAttribute("href", /amarena\.productions/);
    await expect(gallery.locator("[data-play]")).toHaveAttribute("aria-label", /Play slideshow|Reproducir fotos/);
    const credit = gallery.locator('figure[aria-hidden="false"] .credit a');
    await expect(credit).toHaveText("@gcmediamiami");
    await gallery.locator('[data-change="1"]').click();
    await expect(credit).toHaveText("Romina Raggio Photography");
    await page.keyboard.press("ArrowLeft");
    await expect(credit).toHaveText("@gcmediamiami");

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
