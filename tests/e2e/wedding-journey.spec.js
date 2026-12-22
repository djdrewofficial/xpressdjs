import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

async function open(page, path) {
  await page.goto(path);
  const banner = page.locator(".consent-region");
  if (await banner.isVisible()) await banner.locator("button").last().click();
}

for (const lang of ["/", "/es/"]) {
  const inquiry = lang + "check-availability/";
  test("Artist links override another artist in a saved draft " + lang, async ({ page }) => {
    await open(page, inquiry + "?artist=atomic&ceremony=1");
    await expect(page.locator("#ceremony")).toBeChecked();
    for (const [slug, id] of [["dj-drew-segura", "drew"], ["djatomic", "atomic"], ["djnaqeeb", "naqeeb"], ["djrere", "rere"], ["djphil", "phil"]]) {
      await open(page, lang + slug + "/");
      const links = page.locator('a[href*="check-availability"]');
      expect(await links.count()).toBeGreaterThan(1);
      for (const link of await links.all()) await expect(link).toHaveAttribute("href", inquiry + "?artist=" + id);
      await page.locator('header a[href*="check-availability"]').first().click();
      await expect(page.locator("#artist")).toHaveValue(id);
      await expect(page.locator("#ceremony")).not.toBeChecked();
    }
  });
  test("Unknown details and a new date " + lang, async ({ page }) => {
    await open(page, inquiry + "?artist=atomic&ceremony=1");
    const year = new Date().getFullYear() + 1;
    await page.locator("#eventDate").fill(year + "-02-12");
    await page.locator("#grp-relation input").first().check();
    await page.locator("#venueName").fill("Prior venue");
    await page.locator("#guests").fill("60");
    await page.locator("#venuePending").check();
    await page.locator("#guestsPending").check();
    await expect(page.locator("#guests")).toBeDisabled();
    await expect(page.locator("#venueName")).toBeDisabled();
    await page.locator('[data-nav="next"]').click();
    await expect(page.locator('[data-recap]').first()).not.toContainText("Prior venue");
    await expect(page.locator('[data-listen]').first()).toHaveAttribute("href", lang + "djatomic/#live");
    await expect(page.locator("#consult-info")).toBeVisible();
    const key = () => page.evaluate(() => sessionStorage.getItem("xe-lead-sid"));
    const saved = await key();
    for (const choice of ["resume", "new"]) {
      await open(page, lang);
      await page.locator("#availability [data-event-date]").fill(year + "-05-02");
      await page.locator("#availability button").click();
      await page.locator('#draft-choice button[value="' + choice + '"]').click();
      await expect(page.locator("#eventDate")).toHaveValue(year + (choice === "new" ? "-05-02" : "-02-12"));
      await expect(page.locator("#artist")).toHaveValue(choice === "new" ? "" : "atomic");
      await expect(page.locator("#venuePending")).toBeChecked({checked:choice === "resume"});
      await expect(page.locator("#ceremony")).toBeChecked({checked:choice === "resume"});
      expect((await key()) === saved).toBe(choice === "resume");
    }
  });
  test("Extras, credits and lighting rates " + lang, async ({ page }) => {
    await open(page, lang + "epic-extras-1/");
    await expect(page.locator(".extras .credit a")).toHaveCount(7);
    await expect(page.locator("figure.clouds")).toBeVisible();
    await page.locator('label[for="party"]').click();
    await expect(page.locator("figure.party")).toBeVisible();
    await expect(page.locator("figure.clouds")).toBeHidden();
    await page.keyboard.press("ArrowLeft");
    await expect(page.locator("figure.clouds")).toBeVisible();
    await page.locator('.lights a[href$="#effects"]').click();
    await expect(page.locator("#effects dl")).toBeVisible();
    await expect(page.locator("#catalog")).not.toContainText(/Uplighting rental|Alquiler de iluminación ambiental/);
    await expect(page.locator("#faq-reserve")).toBeVisible();
    await expect(page.locator("#faq-contingency")).toBeVisible();
  });
}
