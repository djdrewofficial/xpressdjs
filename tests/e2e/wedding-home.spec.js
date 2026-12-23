import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

for (const path of ["/", "/es/"]) {
  test("real Music and Timeline screenshots open at full size on " + path, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(path);
    const consent = page.locator(".consent-region");
    if (await consent.isVisible()) await consent.locator("button").last().click();
    const section = page.locator("#planning-app");
    await expect(section.locator(".credit a")).toHaveText("@theschauphotography");
    await expect(section.locator(".home-btn")).toHaveAttribute("href", path + "vibo/");
    const viewer = page.locator("#app-preview");
    for (const file of ["03-music", "05-timeline"]) {
      const src = "/images/app/" + file + ".webp";
      const preview = section.locator('a[href="' + src + '"]');
      await expect(preview.locator("img")).toHaveAttribute("src", src);
      await preview.click();
      await expect(viewer).toBeVisible();
      await expect(viewer.locator("img")).toHaveAttribute("src", src);
      await expect(viewer.locator("img")).toBeInViewport({ ratio: 0.99 });
      if (file === "03-music") await page.keyboard.press("Escape");
      else await viewer.locator("button").click();
      await expect(viewer).toBeHidden();
      await expect(preview).toBeFocused();
    }
  });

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
    await expect(page.locator(".w-actions a").last()).toHaveAttribute("href", path + "djs/");
    await expect(page.locator("#djs h3")).toHaveText(["Drew Segura", "DJ Atomic"]);
    await expect(page.locator(".w-copy a")).toHaveText(["Drew Segura", "DJ Atomic"]);
    await expect(page.locator("#djs .artist-photo .credit a")).toHaveCount(2);
    await expect(page.locator(".stories .credit a")).toHaveText(["Leo Photographer", "GC Media Miami", "Jupiter Wedding Photo", "@kristinashleyphotography_"]);
    await expect(page.locator("#djs .live-play")).toHaveCount(2);
    await expect(page.locator("#djs")).not.toContainText("$");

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

  test(`DJ directory and profile links from ${path}`, async ({ page }) => {
    await page.goto(path);
    const consent = page.locator(".consent-region");
    if (await consent.isVisible()) await consent.locator("button").last().click();
    const profiles = ["dj-drew-segura", "djatomic", "djnaqeeb", "djrere", "djphil"];
    await expect(page.locator("#djs article a.artist-link")).toHaveCount(2);
    for (let i = 0; i < 2; i++) {
      await expect(page.locator("#djs article a.artist-link").nth(i)).toHaveAttribute("href", path + profiles[i] + "/");
    }
    await page.locator("#djs .all").click();
    await expect(page).toHaveURL(new URL(path + "djs/", page.url()).href);
    await expect(page.locator(".switch-language")).toHaveAttribute("href", path === "/" ? "/es/djs/" : "/djs/");
    await expect(page.locator(".home-nav .primary")).toHaveAttribute("href", path + "check-availability/");
    await expect(page.locator(".lineup-book .primary")).toHaveAttribute("href", path + "check-availability/");
    await expect(page.locator(".included a")).toHaveAttribute("href", path + "pricing/");
    await expect(page.locator("#djs h3")).toHaveText(["Drew Segura", "DJ Atomic"]);
    await expect(page.locator("#djs .credit a")).toHaveText(["The Schau Photography", "Leo Photographer"]);
    await expect(page.locator("#live .live-play")).toHaveCount(2);
    await expect(page.locator(".additional ul")).toBeHidden();
    await page.locator(".additional summary").click();
    await expect(page.locator(".additional ul")).toBeVisible();
    await expect(page.locator(".additional h3")).toHaveText(["DJ Naqeeb", "DJ ReRe", "DJ Phil"]);
    await expect(page.locator(".additional .portrait img")).toHaveCount(3);
    const links = page.locator(".profile-line a, .additional li a");
    await expect(links).toHaveCount(5);
    for (let i = 0; i < profiles.length; i++) {
      await expect(links.nth(i)).toHaveAttribute("href", path + profiles[i] + "/");
    }
    await expect(page.locator(".rate")).toHaveText([/2,750/, /2,500/, /1,950/, /1,950/, /1,950/]);
  });

  test("wedding films and live sets load on demand on " + path, async ({ page }) => {
    await page.route("https://www.youtube-nocookie.com/**", route => route.fulfill({ contentType: "text/html", body: "" }));
    for (const url of [path, path + "djs/"]) {
      await page.goto(url);
      const consent = page.locator(".consent-region");
      if (await consent.isVisible()) await consent.locator("button").last().click();
      const ids = ["IfiDx2t5OZI", "VZIEL4B_y4c"];
      if (url !== path) ids.unshift("8jkro4IHl2g", "kH4JBmuWiHc");
      const buttons = page.locator(".live-play");
      const frame = page.locator(".video-modal iframe");
      await expect(buttons).toHaveCount(ids.length);
      await expect(frame).toHaveCount(0);
      for (let i = 0; i < ids.length; i++) {
        await buttons.nth(i).click();
        await expect(frame).toHaveAttribute("src", new RegExp("youtube-nocookie.com/embed/" + ids[i]));
        await page.keyboard.press("Escape");
        await expect(frame).toHaveCount(0);
        await expect(buttons.nth(i)).toBeFocused();
      }
    }
  });

  test("artist requests preserve an editable preference and draft on " + path, async ({ page }) => {
    const artist = page.locator("#artist");
    await page.goto(path + "check-availability/?artist=unknown");
    await expect(artist).toHaveValue("");
    await page.evaluate(() => {
      const notes = document.querySelector("#notes");
      notes.value = "Outdoor ceremony";
      notes.dispatchEvent(new Event("input", { bubbles: true }));
    });
    for (const [link, choice] of [["#drew .primary", "drew"], ["#atomic .primary", "atomic"], [".lineup-book .outline", "recommend"]]) {
      await page.goto(path + "djs/");
      const consent = page.locator(".consent-region");
      if (await consent.isVisible()) await consent.locator("button").last().click();
      await page.locator(link).click();
      await expect(artist).toHaveValue(choice);
      await expect(page.locator("#notes")).toHaveValue("Outdoor ceremony");
    }
    await artist.selectOption("atomic");
    await page.reload();
    await expect(artist).toHaveValue("atomic");
    await expect(page.locator("#notes")).toHaveValue("Outdoor ceremony");
    await artist.selectOption("");
    await expect(page.locator("#notes")).toHaveAttribute("maxlength", "2000");
  });
}

test("the mobile hero rotates automatically and pauses on swipe", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const hero = page.locator(".w-hero");
  const credit = hero.locator('figure[aria-hidden="false"] .credit a');
  await expect(hero.locator("[data-play]")).toHaveAttribute("aria-label", "Pause slideshow");
  await expect(credit).toHaveText("@gcmediamiami", { timeout: 10000 });
  await hero.evaluate((element) => {
    const touch = (clientX) => new Touch({ identifier: 1, target: element, clientX, clientY: 140 });
    element.dispatchEvent(new TouchEvent("touchstart", { touches: [touch(300)] }));
    element.dispatchEvent(new TouchEvent("touchend", { changedTouches: [touch(70)] }));
  });
  await expect(credit).toHaveText("Romina Raggio Photography");
  await expect(hero.locator("[data-play]")).toHaveAttribute("aria-label", "Play slideshow");
});

test("Reduced motion loads one hero and keeps credits paired during rapid changes", async ({page})=>{
  const photos=[];
  await page.setViewportSize({width:390,height:844});
  await page.route("**/images/home/*.webp",async route=>{
    const file=route.request().url().split("/").pop();
    photos.push(file);
    if(file==="newlyweds.webp") await new Promise(resolve=>setTimeout(resolve,450));
    await route.continue();
  });
  await page.goto("/");
  const consent=page.locator(".consent-region");
  if (await consent.isVisible()) await consent.locator("button").last().click();
  const slides=page.locator(".w-slides");
  await expect(slides.locator("img[src]")).toHaveCount(1);
  expect(photos).not.toContain("newlyweds.webp");
  await slides.locator('[data-change="1"]').dblclick();
  const active=slides.locator('figure[aria-hidden="false"]');
  await expect(active.locator(".credit a")).toHaveText("Romina Raggio Photography");
  await page.waitForLoadState("networkidle");
  await expect(active.locator("img")).toHaveAttribute("src","/images/home/dip.webp");
  await expect(slides.locator("img[src]")).toHaveCount(3);
});
