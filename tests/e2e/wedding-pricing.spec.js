import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

for (const path of ["/", "/es/"]) {
  test("wedding prices and artist inquiries on " + path + "pricing/", async ({ page }) => {
    await page.goto(path + "pricing/");
    const consent = page.locator(".consent-region");
    if (await consent.isVisible()) await consent.locator("button").last().click();

    await expect(page.locator("#exclusive-rates h3")).toHaveText(["Drew Segura", "DJ Atomic"]);
    const rates = page.locator(".artist-rate strong");
    const ceremony = page.locator("#atomic .coverage-switch input");
    const included = path === "/" ? "Ceremony included" : "Ceremonia incluida";
    const lighting = path === "/" ? /uplighting.*wash lights/ : /iluminación ambiental.*luces wash/;
    await expect(page.locator(".price-intro")).toContainText(lighting);
    await expect(page.locator("#faq-lighting p")).toContainText(lighting);
    await expect(page.locator(".quick-rates small")).toHaveText([included, /\+\$250/]);
    await expect(page.locator("#drew .ceremony-option")).toContainText(included);
    await expect(page.locator("#drew [role=switch]")).toHaveCount(0);
    await expect(page.locator("#atomic .ceremony-option")).toContainText("+$250");
    await expect(page.locator("#faq-ceremony p")).not.toContainText("$3,000");
    await expect(rates).toHaveText(["$2,750", "$2,500"]);
    await ceremony.check();
    await expect(rates).toHaveText(["$2,750", "$2,750"]);
    // Drew already includes ceremony sound and standard lighting in both estimates.
    await expect(page.locator(".estimate dd")).toHaveText(["$4,775", "$5,575"]);
    for (const event of await page.locator(".event-example").all()) {
      const prices = (await event.locator("dd").allTextContents()).map(s => Number(s.replace(/[$,]/g, "")));
      expect(prices[0]).toBe(2750);
      const total = prices.pop();
      expect(prices.reduce((sum, price) => sum + price, 0)).toBe(total);
      await expect(event.locator(".credit a")).toBeVisible();
    }
    await ceremony.uncheck();
    await expect(rates).toHaveText(["$2,750", "$2,500"]);
    await page.locator(".more-rates summary").click();
    await expect(page.locator(".supporting:visible")).toHaveCount(3);
    for (const id of ["drew", "atomic", "recommend"]) {
      const url = path + "check-availability/?artist=" + id;
      await page.locator('main a[href="' + url + '"]').click();
      await expect(page.locator("#artist")).toHaveValue(id);
      await page.goto(path + "pricing/");
    }
  });
}
