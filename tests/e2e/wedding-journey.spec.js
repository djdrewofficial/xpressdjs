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

for (const lang of ["/", "/es/"]) {
  test("each production page passes an editable service to the inquiry " + lang, async ({page}) => {
    const services = ["lighting","hora-loca","co2-cannon","live-musicians","cold-sparks","dancing-on-the-clouds","content"];
    for (const id of services) {
      const slug = id === "content" ? "wedding-content-creator" : "epic-extras-1/" + id;
      await open(page, lang + slug + "/");
      await expect(page.locator('img[src*="11-hora-loca"]')).toHaveCount(0);
      const request = lang + "check-availability/?service=" + id;
      for (const button of await page.locator(".ed-hero .primary,.ending .primary,.home-nav .primary").all()) {
        await expect(button).toHaveAttribute("href",request);
      }
      if (id === "live-musicians") {
        await expect(page.locator("#rates dl dd")).toHaveText([/By request|A consultar/,"$575"]);
        for (const instrument of ["sax","violin"]) {
          await expect(page.locator('#rates a[href$="?service='+instrument+'"]')).toBeVisible();
        }
      }
      await page.locator(".ed-hero .primary").click();
      await expect(page.locator("#service")).toHaveValue(id);
      await expect(page.locator("#service")).toBeVisible();
    }
  });

  test("Eastpointe photos have both gallery credits and lead to live music " + lang, async ({page}) => {
    await open(page,lang+"palm-beach-wedding-dj/");
    await expect(page.locator('img[src^="/images/eastpointe/"]')).toHaveCount(2);
    for (const credit of ["www.jupiterweddingphoto.com","kristinashleyphotography_"]) {
      await expect(page.locator('.ed-photo .credit a[href*="'+credit+'"]')).toHaveCount(2);
    }
    await page.locator("#eastpointe a[href$=\"#rates\"]").click();
    await expect(page.locator("#rates")).toContainText("$575");
    await page.locator('#rates a[href$="?service=sax"]').click();
    await expect(page.locator("#service")).toHaveValue("sax");
  });
}

test("Drew in Spanish has his story, media, translated reviews and correct rate", async ({page}) => {
  await open(page,"/es/dj-drew-segura/");
  await expect(page.locator(".about")).toContainText("Barranquilla");
  await expect(page.locator(".origin")).toContainText("13 años");
  await expect(page.locator(".origin")).toContainText("2016");
  await expect(page.locator(".planning")).toContainText("pastel");
  await expect(page.getByText(/Traducción del inglés/)).toHaveCount(2);
  await expect(page.locator("#sound .listen")).toHaveAttribute("href", /mixcloud\.com/);
  await expect(page.locator("#live .video-facade")).toHaveCount(4);
  await expect(page.locator("#live .reel")).toHaveCount(2);
  await expect(page.locator(".post-link[hreflang=es]")).toHaveCount(3);
  await expect(page.locator("#pricing .price")).toContainText("$2,750");
  await page.locator("#pricing .inquire").click();
  await expect(page.locator("#artist")).toHaveValue("drew");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
});

for (const lang of ["/", "/es/"]) {
  test("Production, ceremony and planner links reveal the promised details " + lang, async ({page}) => {
    await open(page, lang);
    await page.locator(".service-ceremony a").first().click();
    await expect(page.locator("#ceremony .moment")).toBeVisible();
    await page.locator(".timeline summary").nth(2).click();
    await page.locator('.moment a[href$="#cues"]').click();
    await expect(page.locator('#cues li')).toHaveCount(4);
    await page.locator('#cues a[href$="#faq-insurance"]').click();
    await expect(page.locator("#faq-insurance p")).toBeVisible();
    for (const hash of ["faq-reserve", "faq-contingency"]) {
      await page.locator('.terms a[href="#'+hash+'"]').click();
      await expect(page.locator('#'+hash+' p')).toBeVisible();
    }
    await open(page, lang + "djnaqeeb/");
    await expect(page.locator(".mc")).toContainText(/MC|maestro de ceremonias/);
    await page.locator(".price a").click();
    await expect(page.locator(".more-rates .supporting:visible")).toHaveCount(3);
    await page.locator(".more-rates a").click();
    await expect(page.locator("#more-artists ul")).toBeVisible();
  });

  test("Both artists have their own story and media " + lang, async ({page}) => {
    await open(page, lang + "dj-drew-segura/");
    await expect(page.locator(".origin")).toContainText("YouNow");
    await expect(page.locator(".second-mix")).toHaveAttribute("href", /mixcloud\.com\/djdrewofficial\/latin-music-quick-mix/);
    await open(page, lang + "djatomic/");
    await expect(page.locator(".diptych .credit a")).toHaveText(["Leo Photographer","Leo Photographer"]);
    for (const file of ["toast","dance-circle"]) {
      await expect(page.locator('.diptych img[src$="/'+file+'.webp"]')).toBeVisible();
    }
  });
}
