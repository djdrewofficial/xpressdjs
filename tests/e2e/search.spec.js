import { test, expect } from "@playwright/test";

const origin = "https://xpressdjs.com";
for (const prefix of ["/", "/es/"]) {
  test("search visibility, featured artists and local services " + prefix, async ({page, request}) => {
    const map = await (await request.get("/sitemap.xml")).text();
    const url = path => origin + prefix + path + "/";
    // Inspect the static head without loading media, analytics or embeds.
    const inspect = async path => {
      const response = await request.get(prefix + path + "/");
      expect(response.status()).toBe(200);
      return page.evaluate(html => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return {
          title: doc.title, robots: doc.querySelector('meta[name=robots]')?.content || "",
          canonical: doc.querySelector('link[rel=canonical]')?.href,
          es: doc.querySelector('link[hreflang=es]')?.href,
          en: doc.querySelector('link[hreflang=en]')?.href,
          schema: Array.from(doc.querySelectorAll('script[type="application/ld+json"]'), s => JSON.parse(s.textContent)),
        };
      }, await response.text());
    };
    for (const path of ["djphil", "djrere", "consult"]) {
      expect(map).not.toContain(url(path));
      const result = await inspect(path);
      expect(result.robots).toContain("noindex");
      expect(result.es).toBeUndefined();
    }
    for (const path of ["djs", "djatomic", "dj-drew-segura", "wedding-dj-miami",
                        "services/fort-lauderdale-wedding-dj", "palm-beach-wedding-dj", "services/djs"]) {
      expect(map).toContain("<loc>" + url(path) + "</loc>");
      const result = await inspect(path);
      expect(result.robots.includes("noindex")).toBe(result.title.startsWith("[Staging]"));
      expect(result.canonical).toBe(url(path));
      expect(result.en).toBe(origin + "/" + path + "/");
      expect(result.es).toBe(origin + "/es/" + path + "/");
      const schema = type => result.schema.find(x => x["@type"] === type);
      if (path === "djs") {
        const items = schema("ItemList").itemListElement.map(x => x.item);
        expect(items.map(i=>i.name)).toEqual(["Drew Segura", "DJ Atomic"]);
        expect(items.map(i=>i.url)).toEqual([url("dj-drew-segura"), url("djatomic")]);
      } else if (path.startsWith("dj")) {
        expect(schema("ProfilePage").mainEntity["@id"]).toBe(origin + "/" + path + "/#artist");
      } else {
        expect(schema("Service")).toMatchObject({url:url(path), provider:{"@id":origin + "/#business"}});
      }
    }
  });
}
