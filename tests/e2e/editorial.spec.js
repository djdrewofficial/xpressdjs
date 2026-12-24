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
    await expect(page.locator(".ed-tiles .photo-link")).toHaveCount(4);
    await page.locator(".finder select").selectOption("Music Tips");
    const guides=page.locator("[data-guide]:visible");
    expect(await guides.count()).toBeGreaterThan(1);
    await page.locator(".finder input").fill("zzzz0000");
    await expect(guides).toHaveCount(0);
    await page.locator(".finder input").fill("");
    await page.locator('.photo-link[href*="anita-abia"]').click();
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute("content","article");
    await expect(page.locator(".article-copy")).toContainText("Leo Photographer");
    await expect(page.locator(".ending .primary")).toHaveAttribute("href",lang+"check-availability/?artist=atomic");
  });
  test("Booth galleries and inquiry preferences " + lang, async ({page})=>{
    for (const [path,key] of [["glam-booth","glam"],["keychain-photo-booth-station","keychain"]]){
      await visit(page,lang+path+"/");
      if(key==="glam") await expect(page.locator('.feature-link[href="#details"]')).toContainText("$1,670");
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

for (const lang of ["/","/es/"]) {
  test("All wedding stories have translations, photographer links and the right artist " + lang, async ({page})=>{
    await visit(page,lang+"wedding-blog/");
    const stories=await page.locator(".ed-tiles a.photo-link").evaluateAll(links=>links.map(a=>a.pathname));
    expect(stories).toHaveLength(4);
    for(const path of stories) {
      expect(path.startsWith(lang+"wedding-blog/")).toBe(true);
      await visit(page,path);
      const alternate=lang==="/"?"/es/":"/";
      const altLocale=alternate==="/"?"en":"es";
      await expect(page.locator('link[rel="alternate"][hreflang="'+altLocale+'"]')).toHaveAttribute("href","https://xpressdjs.com"+alternate+path.slice(lang.length));
      const creditCount=path.includes("eastpointe")?2:1;
      await expect(page.locator(".cover .credit a")).toHaveCount(creditCount);
      const photos=page.locator(".article-copy img");
      expect(await photos.count()).toBeGreaterThanOrEqual(5);
      const credited=await photos.evaluateAll((imgs,count)=>imgs.every(img=>{
        const caption=img.closest("p").nextElementSibling;
        return img.alt && caption?.querySelectorAll('em a[href^="https://"]').length===count;
      }),creditCount);
      expect(credited).toBe(true);
      const artist=path.includes("anita-abia")?"atomic":"drew";
      await page.locator(".ending .primary").click();
      await expect(page.locator("#artist")).toHaveValue(artist);
      await expect(page.locator("html")).toHaveAttribute("lang",lang==="/es/"?"es":"en");
    }
  });
  test("Local weddings and lighting examples " + lang, async ({page})=>{
    await visit(page,lang+"wedding-dj-miami/");
    await expect(page.locator('img[src$="/toast.webp"],img[src$="/dance-circle.webp"]')).toHaveCount(2);
    await expect(page.locator("#artists .live-play")).toHaveCount(1);
    await expect(page.locator("#artists .feature-link")).toHaveAttribute("href",lang+"djatomic/");
    await visit(page,lang+"epic-extras-1/lighting/");
    await expect(page.locator(".sequence .credit a")).toHaveText(Array(3).fill("Mandy Rose Photography"));
    await expect(page.locator(".sequence img[src*='zianny-dominic']")).toHaveCount(3);
    await page.locator(".ed-questions summary").last().click();
    await expect(page.locator(".ed-questions details[open] p")).toContainText(/Clouds|nubes/);
  });
}

for (const lang of ["/","/es/"]) {
  const language=lang==="/"?"en":"es";
  const domain="https://xpressdjs.com";
  const guide="wedding-blog/how-much-does-a-wedding-dj-cost-south-florida/";
  test("Pricing guide follows the selected language and DJ " + lang, async ({page})=>{
    await visit(page,lang+"pricing/");
    await page.locator('.terms a[href$="'+guide+'"]').click();
    await expect(page.locator("html")).toHaveAttribute("lang",language);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content",domain+lang+guide);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href",domain+lang+guide);
    await expect(page.locator('.trail a').last()).toHaveAttribute("href",lang+"wedding-blog/");
    await expect(page.locator('.article-copy')).toContainText("$3,720");
    await expect(page.locator('.article-copy')).toContainText("$3,470");
    await expect(page.locator('.article-copy a[href$="?event=corporate"]')).toHaveAttribute("href",lang+"check-availability/?event=corporate");
    await page.locator('.article-copy a[href$="?artist=atomic"]').click();
    await expect(page.locator("#artist")).toHaveValue("atomic");
    await expect(page.locator("html")).toHaveAttribute("lang",language);
  });

  test("Artist identities and article photos " + lang, async ({page})=>{
    const schema=type=>page.locator('script[type="application/ld+json"]').evaluateAll((els,type)=>
      els.map(el=>JSON.parse(el.textContent)).find(data=>data["@type"]===type),type);
    for (const [slug,name] of [["djatomic/","DJ Atomic"],["dj-drew-segura/","Drew Segura"]]){
      await visit(page,lang+slug);
      const profile=await schema("ProfilePage");
      expect(profile.inLanguage).toBe(language);
      expect(profile.url).toBe(domain+lang+slug);
      expect(profile.mainEntity.name).toBe(name);
      expect(profile.mainEntity["@id"]).toBe(domain+"/"+slug+"#artist");
      await page.locator('a.article-link[href*="wedding-blog/"]').filter({hasNotText:/All blog posts|Ver el blog/}).first().click();
      await expect(page.locator(".article-copy")).toBeVisible();
      expect((await schema("BlogPosting")).about["@id"]).toBe(profile.mainEntity["@id"]);
      expect((await schema("BreadcrumbList")).itemListElement[1].item).toBe(domain+lang+"wedding-blog/");
      const photos=page.locator(".article-copy img");
      expect(await photos.count()).toBeGreaterThan(0);
      expect(await photos.evaluateAll(images=>images.every(i=>i.width>0 && i.height>0 &&
        Number(i.getAttribute("width"))>0 && Number(i.getAttribute("height"))>0 && i.loading==="lazy"))).toBe(true);
    }
    await visit(page,lang+"djphil/");
    expect(await schema("ProfilePage")).toBeUndefined();
  });
}

for (const lang of ["/","/es/"]) {
  test("Guide photos keep their linked credits and booking choices " + lang, async ({page})=>{
    for (const [slug,credits,choice] of [
      ["dancing-on-the-clouds-first-dance-south-florida",["GC Media Miami","Mandy Rose Photography"],"service=dancing-on-the-clouds"],
      ["multicultural-wedding-dj-south-florida",["Jupiter Wedding Photo","@kristinashleyphotography_","Leo Photographer"],"artist=recommend"]
    ]) {
      await visit(page,lang+"wedding-blog/"+slug+"/");
      const article=page.locator(".article-copy");
      await expect(article.locator("img")).toHaveCount(2);
      const bylines=article.locator('p:has(img) + p em a[href^="https://"]');
      expect(await bylines.allTextContents()).toEqual(credits);
      for(const link of await bylines.all()) await expect(link).toBeVisible();
      await article.locator('a[href$="?'+choice+'"]').click();
      const [field,value]=choice.split("=");
      await expect(page.locator("#"+field)).toHaveValue(value);
      await expect(page.locator("html")).toHaveAttribute("lang",lang==="/"?"en":"es");
    }
  });
}
