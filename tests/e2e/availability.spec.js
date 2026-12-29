import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce", viewport: { width: 390, height: 844 } });

async function mockSubmission(page) {
  const requests = [];
  await page.route("https://api.leadconnectorhq.com/**", r => r.fulfill({ body: "" }));
  await page.route("https://link.msgsndr.com/**", r => r.fulfill({ body: "" }));
  await page.route("**/api/lead", r => {
    requests.push(r.request().postDataJSON());
    return r.fulfill({ json: { ok: true, saved: true, submissionId: requests.at(-1).submissionId, bookConsult: true } });
  });
  return requests;
}

async function closeBanner(page) {
  const banner = page.locator(".consent-region");
  if (await banner.isVisible()) await banner.locator("button").last().click();
}

async function fillEvent(page) {
  await page.locator("#eventDate").fill((new Date().getFullYear() + 1) + "-06-15");
  await page.locator("#venueName").fill("Example Hall");
  await page.locator("#venueCity").fill("Miami");
  await page.locator("#guests").fill("120");
}

async function fillContact(page) {
  await page.locator("#firstName").fill("Test");
  await page.locator("#lastName").fill("Guest");
  await page.locator("#email").fill("test@example.org");
  await page.locator("#phone").fill("9545550178");
}

for (const path of ["/", "/es/"]) {
  test("wedding role is required without collecting partner names on " + path, async ({ page }) => {
    const requests = await mockSubmission(page);
    await page.goto(path + "check-availability/");
    await closeBanner(page);
    const roles = page.locator("#grp-relation input");
    const next = page.locator('[data-nav="next"]');
    await expect(page.locator("#grp-relation")).toBeVisible();
    await expect(page.locator("#grp-relation input:required")).toHaveCount(5);
    await expect(page.locator("#grp-relation input:checked")).toHaveCount(0);
    await expect(page.locator("#startTime, #endTime, #planning-details")).toHaveCount(0);
    await fillEvent(page);
    await next.click();
    await expect(page.locator("#form-error")).toContainText(/role in the wedding|relación con la boda/);
    await expect(page.locator("#firstName")).toBeHidden();
    for (const i of [1, 0, 2, 4, 3]) {
      await roles.nth(i).check();
      await expect(page.locator("#form-error")).toBeEmpty();
      await next.click();
      await expect(page.locator("#firstName")).toBeVisible();
      await expect(page.locator('#grp-partners, input[name^="partner"]')).toHaveCount(0);
      if (i !== 3) await page.locator('[data-nav="back"]').click();
    }
    await fillContact(page);
    // A tab saved by the previous form must drop its old partner data.
    await page.evaluate(() => {
      const draft = JSON.parse(sessionStorage.getItem("xe-lead-draft"));
      draft.partner1First = "Alex";
      draft.partner2Last = "Sample";
      sessionStorage.setItem("xe-lead-draft", JSON.stringify(draft));
    });
    await page.reload();
    await expect(roles.nth(3)).toBeChecked();
    await expect(page.locator("#firstName")).toHaveValue("Test");
    expect(await page.evaluate(() => sessionStorage.getItem("xe-lead-draft"))).not.toContain("partner");
    const staging = await page.locator("#staging-result").count();
    await next.click();
    await expect(page.locator(staging ? "#staging-result" : "#form-success")).toBeVisible();
    expect(requests).toHaveLength(staging ? 0 : 1);
    if (staging) {
      await expect(page.locator("#preview-relation")).toHaveText("I'm a Wedding Planner / Coordinator");
    } else {
      expect(requests[0]).toMatchObject({ relation: "I'm a Wedding Planner / Coordinator", firstName: "Test", artist: "" });
      expect(Object.keys(requests[0]).filter(k => k.startsWith("partner"))).toEqual([]);
    }
  });

  test("requested DJ uses all seven CRM options on " + path, async ({ page }) => {
    const requests = await mockSubmission(page);
    const choices = [
      ["drew", "Drew Segura"], ["atomic", "DJ Atomic"], ["naqeeb", "DJ Naqeeb"],
      ["rere", "DJ ReRe"], ["phil", "DJ Phil"], ["recommend", "Help me choose a DJ"], ["", "No preference yet"],
    ];
    for (const [artist, label] of choices) {
      await page.goto(path + "check-availability/");
      await closeBanner(page);
      await page.locator("#artist").selectOption(artist);
      await expect(page.locator("#notes")).toHaveAttribute("maxlength", "2000");
      await page.locator("#notes").fill("Salsa & merengue");
      await fillEvent(page);
      await page.locator("#grp-relation input").nth(1).check();
      const next = page.locator('[data-nav="next"]');
      await next.click();
      await fillContact(page);
      const staging = await page.locator("#staging-result").count();
      await next.click();
      if (staging) {
        await expect(page.locator("#preview-dj")).toBeVisible();
        await expect(page.locator("#preview-dj")).toHaveText(label);
        expect(requests).toHaveLength(0);
      } else {
        await expect(page.locator("#form-success")).toBeVisible();
        expect(requests.at(-1)).toMatchObject({ artist, notes: "Salsa & merengue", ceremony: false });
        expect(Object.keys(requests.at(-1)).filter(k => k.startsWith("partner"))).toEqual([]);
      }
    }
  });

  test("availability inquiry carries coverage from " + path + "pricing/", async ({ page }) => {
    const requests = await mockSubmission(page);
    await page.goto(path + "pricing/");
    await closeBanner(page);
    await page.locator("#atomic .coverage-switch input").check();
    await page.locator("#atomic .artist-actions .primary").click();
    await expect(page.locator("#artist")).toHaveValue("atomic");
    await expect(page.locator("#ceremony")).toBeChecked();
    await expect(page.locator("#artist-rate")).toContainText("$2,750");
    await expect(page.locator(".cover-scene:visible .credit a")).toHaveText("Leo Photographer");
    await expect(page).toHaveURL(/check-availability\/$/);
    await page.locator("#notes").fill("Soca and Afrobeats");
    await page.reload();
    await expect(page.locator("#ceremony")).toBeChecked();
    await page.locator("#ceremony").uncheck();
    await expect(page.locator("#artist-rate")).toContainText("$2,500");
    await page.locator("#ceremony").check();
    await page.locator("#artist").selectOption("drew");
    await expect(page.locator("#ceremony")).not.toBeChecked();
    await expect(page.locator("#ceremony")).toBeHidden();
    await expect(page.locator("#artist-rate")).toContainText("$2,750");
    await expect(page.locator("#choice-detail")).toContainText(/Includes|Incluye/);
    await expect(page.locator(".cover-scene:visible .credit a")).toHaveText("The Schau Photography");
    await page.locator("#help-choose").click();
    await expect(page.locator("#artist")).toHaveValue("recommend");
    await expect(page.locator("#choice-panel")).not.toContainText("$", { useInnerText: true });
    await expect(page.locator("#notes")).toHaveValue("Soca and Afrobeats");
    await fillEvent(page);
    await page.locator("#grp-relation input").first().check();
    const next = page.locator('[data-nav="next"]');
    await next.click();
    await expect(page.locator(".form-step [data-recap]")).toContainText("Example Hall");
    await page.locator('[data-nav="back"]').click();
    await page.locator("#artist").selectOption("atomic");
    await page.locator("#ceremony").check();
    await next.click();
    await fillContact(page);
    await page.locator('[name=preferredMethod][value=SMS]').check();
    await next.click();
    await expect(page.locator("#smsConsent")).toHaveAttribute("aria-invalid", "true");
    await page.locator('[name=preferredMethod][value=Email]').check();
    await expect(page.locator("#form-error")).toBeEmpty();
    await page.locator('[name=preferredMethod][value=SMS]').check();
    await page.locator("#smsConsent").check();
    await page.reload();
    await expect(page.locator("#smsConsent")).not.toBeChecked();
    await expect(page.locator("#phone")).toHaveValue("9545550178");
    await page.locator('[name=preferredMethod][value=Email]').check();
    const staging = await page.locator("#staging-result").count();
    expect(requests).toHaveLength(0);
    await next.click();
    const result = page.locator(staging ? "#staging-result" : "#form-success");
    await expect(result).toBeVisible();
    await expect(result.locator("[data-recap]")).toContainText(/DJ Atomic.*Example Hall.*\$2,750.*ceremon/);
    await expect(result.locator(".consult-next")).toBeVisible();
    await expect(page.locator("#booking-embed iframe")).toHaveCount(staging ? 0 : 1);
    expect(requests).toHaveLength(staging ? 0 : 1);
    if (!staging) {
      expect(requests[0]).toMatchObject({ artist: "atomic", ceremony: true, notes: "Soca and Afrobeats" });
      expect(requests[0].smsConsent).toBe(false);
      expect(requests[0].consentText).toBe("");
    }
    expect(await page.evaluate(() => sessionStorage.getItem("xe-lead-draft"))).toBeNull();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
}

test("non-wedding inquiry never offers ceremony rates or a consultation calendar", async ({ page }) => {
  const requests = await mockSubmission(page);
  await page.goto("/check-availability/?event=corporate");
  await closeBanner(page);
  await expect(page.locator("#eventType")).toHaveValue("Corporate Event");
  await expect(page.locator("#grp-relation")).toBeHidden();
  await expect(page.locator("#grp-relation input:enabled")).toHaveCount(0);
  await page.locator("#artist").selectOption("atomic");
  await expect(page.locator("#choice-panel")).not.toContainText("$", { useInnerText: true });
  await expect(page.locator("#ceremony")).toBeHidden();
  await page.locator("#eventType").selectOption("Other");
  await fillEvent(page);
  const next = page.locator('[data-nav="next"]');
  await next.click();
  await expect(page.locator("#eventTypeOther")).toHaveAttribute("aria-invalid", "true");
  await page.locator("#eventTypeOther").selectOption("Private Party");
  await next.click();
  await fillContact(page);
  await expect(page.locator("#grp-partners")).toHaveCount(0);
  await expect(page.locator("#startTime, #endTime")).toHaveCount(0);
  const staging = await page.locator("#staging-result").count();
  await next.click();
  const result = page.locator(staging ? "#staging-result" : "#form-thanks");
  await expect(result).toBeVisible();
  await expect(result.locator("[data-recap]")).not.toContainText("$");
  await expect(page.locator(".consult-next:visible, #booking-embed iframe")).toHaveCount(0);
  expect(requests).toHaveLength(staging ? 0 : 1);
  if (!staging) expect(requests[0].eventTypeOther).toBe("Private Party");
});

for (const lang of ["/", "/es/"]) {
  const form = lang + "check-availability/";
  for (const reverse of [false, true]) {
    test("new and resumed inquiries keep events separate " + lang + (reverse ? " AV to wedding" : " wedding to AV"), async ({page}) => {
      const requests = await mockSubmission(page);
      const wedding = form + "?artist=atomic&ceremony=1", av = form + "?event=corporate&service=av";
      const sid = () => page.evaluate(() => sessionStorage.getItem("xe-lead-sid"));
      await page.goto(reverse ? av : wedding);
      await closeBanner(page);
      const original = await sid();
      expect(original).toBeTruthy();
      await fillEvent(page);
      if (reverse) await page.locator("#organization").fill("Example");
      else await page.locator("#grp-relation input").last().check();
      await page.locator("#notes").fill("First request");
      await page.locator('[data-nav="next"]').click();
      await fillContact(page);
      const target = reverse ? wedding : av;
      await page.goto(target);
      const dialog = page.locator("#draft-choice");
      await expect(dialog).toBeVisible();
      await dialog.locator('[value="resume"]').click();
      expect(await sid()).toBe(original);
      await expect(page.locator("#eventType")).toHaveValue(reverse ? "Corporate Event" : "Wedding");
      await expect(page.locator("#service")).toHaveValue(reverse ? "av" : "");
      await expect(page.locator("#notes")).toHaveValue("First request");
      await expect(page.locator("#venueName")).toHaveValue("Example Hall");
      await expect(page.locator("#firstName")).toHaveValue("Test");
      await expect(page.locator("#organization")).toHaveValue(reverse ? "Example" : "");
      await page.goto(target);
      await dialog.locator('[value="new"]').click();
      await expect(page.locator("#eventType")).toHaveValue(reverse ? "Wedding" : "Corporate Event");
      await expect(page.locator("#artist")).toHaveValue(reverse ? "atomic" : "none");
      await expect(page.locator("#service")).toHaveValue(reverse ? "" : "av");
      await expect(page.locator("#ceremony")).toBeChecked({checked:reverse});
      expect(await sid()).not.toBe(original);
      for (const id of ["eventDate","venueName","venueCity","firstName","lastName","phone","email","notes","organization","guests"]) {
        await expect(page.locator("#" + id)).toHaveValue("");
      }
      await expect(page.locator("#grp-relation input:checked")).toHaveCount(0);
      await page.reload();
      await expect(page.locator("#draft-choice")).toBeHidden();
      await expect(page.locator("#notes")).toHaveValue("");
      expect(requests).toHaveLength(0);
    });
  }

  test("same wedding keeps its answers and changes DJs " + lang, async ({page}) => {
    await page.goto(form + "?artist=drew");
    await closeBanner(page);
    await fillEvent(page);
    await page.locator("#grp-relation input").last().check();
    await page.locator("#notes").fill("Merengue");
    await page.goto(form + "?artist=atomic&ceremony=1");
    await expect(page.locator("#draft-choice")).toBeHidden();
    await expect(page.locator("#artist")).toHaveValue("atomic");
    await expect(page.locator("#ceremony")).toBeChecked();
    await expect(page.locator("#venueName")).toHaveValue("Example Hall");
    await expect(page.locator("#notes")).toHaveValue("Merengue");
    await expect(page.locator("#grp-relation input").last()).toBeChecked();
  });

  for (const av of [true,false]) {
    test("service-only quotes preserve comments and the no-DJ choice " + lang + (av ? " AV" : " station"), async ({page}) => {
      const requests = await mockSubmission(page);
      await page.goto(form + (av ? "?event=corporate&service=av" : "?booth=keychain"));
      await closeBanner(page);
      if (av) {
        await page.locator("#organization").fill("Example Co");
      } else {
        await expect(page.locator("#eventType")).toHaveValue("");
        await page.locator("#eventType").selectOption("Other");
        await page.locator("#eventTypeOther").selectOption("Birthday Party");
        await page.locator("#booth").selectOption("station");
        await page.locator("#artist").selectOption("none");
      }
      const selected = await page.locator((av ? "#service" : "#booth") + " option:checked").innerText();
      await expect(page.locator("#artist")).toHaveValue("none");
      await page.locator("#venuePending").check();
      await page.locator("#venueCity").fill("Miami");
      await page.locator("#guestsPending").check();
      await page.locator("#eventDate").fill((new Date().getFullYear()+1)+"-06-15");
      await page.locator("#notes").fill("Test note");
      await page.reload();
      await expect(page.locator("#notes")).toHaveValue("Test note");
      await page.locator('[data-nav="next"]').click();
      await expect(page.locator(".form-step [data-recap]")).toContainText(selected);
      await fillContact(page);
      await page.locator('[data-nav="next"]').click();
      const staging = await page.locator("#staging-result").count();
      const result = page.locator(staging ? "#staging-result" : "#form-thanks");
      await expect(result).toBeVisible();
      await expect(result.locator("[data-recap]")).toContainText(selected);
      await expect(page.locator(".consult-next:visible, #booking-embed iframe")).toHaveCount(0);
      expect(requests).toHaveLength(staging ? 0 : 1);
      if (staging) {
        await expect(page.locator("#preview-dj")).toHaveText("No DJ needed");
        await expect(page.locator("#preview-details")).toHaveText(av ? "AV rentals and production Example Co" : "Keychain station add-on");
        await expect(page.locator("#preview-notes")).toHaveText("Test note");
      } else {
        expect(requests[0]).toMatchObject({
          artist:"none", service:av ? "av" : "", booth:av ? "" : "station",
          organization:av ? "Example Co" : "", notes:"Test note",
          venueCity:"Miami", venuePending:true, guestsPending:true,
        });
      }
    });
  }
}

test("switching language translates the booth without touching the visitor’s text", async ({page}) => {
  await page.goto("/check-availability/?booth=glam");
  await closeBanner(page);
  await page.locator("#notes").fill("Black tie");
  await page.goto("/es/check-availability/");
  await expect(page.locator("#eventType")).toHaveValue("");
  await expect(page.locator("#booth option:checked")).toContainText("Cabina Glam");
  await expect(page.locator("#notes")).toHaveValue("Black tie");
  await page.goto("/es/check-availability/?event=corporate");
  await expect(page.locator("#draft-choice")).toBeVisible();
  await page.locator('#draft-choice [value="new"]').click();
  await expect(page.locator("#booth")).toHaveValue("");
  await expect(page.locator("#notes")).toHaveValue("");
});

test("Only saved requests report an artist category, with no contact or free text", async ({page})=>{
  const requests=await mockSubmission(page);
  await page.goto("/es/check-availability/?artist=atomic");
  await closeBanner(page);
  await page.evaluate(()=>{
    window.captured=[];
    window.track=(event,fields)=>window.captured.push({event,fields});
  });
  await fillEvent(page);
  await page.locator("#grp-relation input").first().check();
  await page.locator("#notes").fill("private sample note");
  await page.locator('[data-nav="next"]').click();
  await fillContact(page);
  const leads=()=>page.evaluate(()=>window.captured.filter(e=>e.event==="generate_lead"));
  expect(await leads()).toEqual([]);
  const preview=await page.locator("#staging-result").count();
  await page.locator('[data-nav="next"]').click();
  await expect(page.locator(preview?"#staging-result":"#form-success")).toBeVisible();
  expect(requests).toHaveLength(preview?0:1);
  expect(await leads()).toEqual(preview?[]:[{event:"generate_lead",fields:{
    form:"check_availability",language:"es",event_group:"wedding",artist_choice:"atomic",
  }}]);
});

test("Contact and availability clicks report categories without the destination or message", async ({page})=>{
  await page.goto("/es/djatomic/");
  const clicks=await page.evaluate(()=>{
    const events=[];
    window.track=(event,fields)=>events.push({event,fields});
    const link=document.querySelector('a[href*="check-availability"][href*="artist=atomic"]');
    link.addEventListener("click",e=>e.preventDefault());
    link.href+="&notes=private";
    link.click();
    link.href="sms:+15555550178?body=private";
    link.click();
    link.href="https://example.org/check-availability/?artist=atomic";
    link.click();
    return events;
  });
  expect(clicks).toEqual([
    {event:"availability_click",fields:{intent:"artist",language:"es"}},
    {event:"contact_click",fields:{method:"text"}},
  ]);
});
