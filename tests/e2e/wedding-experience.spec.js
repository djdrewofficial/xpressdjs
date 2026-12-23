import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

for (const root of ["/", "/es/"]) {
  const url = root + "the-experience/";
  test("Wedding day sections and photo credits on " + url, async ({ page }) => {
    await openWeddings(page, url);
    const photos = page.locator(".weddings img");
    await expect(photos).toHaveCount(11);
    await expect(page.locator(".weddings .credit a")).toHaveText([
      "Cassandra Trcka Photography", "GC Media Miami", "The Schau Photography", "Leo Photographer",
      "Sid Rashlich", "GC Media Miami", "GC Media Miami", "The Schau Photography",
      "Mandy Rose Photography", "Mandy Rose Photography", "Jupiter Wedding Photo",
    ]);
    await expect(page.locator('main a[href^="'+root+'wedding-blog/"]')).toHaveCount(4);
    await expect(page.locator(".opening .primary")).toHaveAttribute("href", root + "check-availability/");
    await expect(page.locator(".coverage a")).toHaveAttribute("href", root + "pricing/");

    for (const width of [390, 741, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      const steps = page.locator(".timeline details");
      for (let i = 0; i < 4; i++) {
        const step = steps.nth(i);
        if (!(await step.evaluate(el => el.open))) await step.locator("summary").click();
        await expect(page.locator(".timeline details[open]")).toHaveCount(1);
        await expect(page.locator(".timeline figure:visible")).toHaveCount(1);
        const figure = page.locator(".timeline figure").nth(i);
        await expect(figure.locator(".credit a")).toBeVisible();
        await figure.scrollIntoViewIfNeeded();
        await expect.poll(() => figure.locator("img").evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
    }
  });

  test("Wedding films and artist inquiries on " + url, async ({ page }) => {
    await page.route("https://www.youtube-nocookie.com/**", r => r.fulfill({ contentType: "text/html", body: "" }));
    await openWeddings(page, url);
    await page.locator(".opening .outline").click();
    await expect(page.locator("#films")).toBeInViewport();
    const artists = page.locator(".performances article");
    await expect(artists.locator("h3")).toHaveText(["Drew Segura", "DJ Atomic"]);
    await expect(artists.locator(".fee")).toHaveText([/\$2,750.*(included|incluida)/, /\$2,500.*\+\$250/]);
    const frame = page.locator(".video-modal iframe");
    for (const [i, id] of ["IfiDx2t5OZI", "VZIEL4B_y4c"].entries()) {
      const film = artists.nth(i).locator(".live-play");
      await expect(frame).toHaveCount(0);
      await artists.nth(i).locator(".credit a").click({ trial: true });
      await film.click();
      await expect(frame).toHaveAttribute("src", new RegExp("/embed/" + id));
      await page.keyboard.press("Escape");
      await expect(film).toBeFocused();
    }
    for (const id of ["drew", "atomic", "recommend"]) {
      await page.locator('main a[href="' + root + 'check-availability/?artist=' + id + '"]').click();
      await expect(page.locator("#artist")).toHaveValue(id);
      await page.goBack();
    }
  });
}

async function openWeddings(page, url) {
  await page.goto(url);
  const consent = page.locator(".consent-region");
  if (await consent.isVisible()) await consent.locator("button").last().click();
}
