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
    const included = path === "/" ? "On-site ceremony included" : "Ceremonia en el lugar incluida";
    const lighting = path === "/" ? /up to 25 uplights.*wash lights/ : /hasta 25 luces ambientales.*luces wash/;
    await expect(page.locator(".price-intro")).toContainText(lighting);
    await expect(page.locator("#faq-lighting p")).toContainText(lighting);
    await expect(page.locator(".quick-rates small")).toHaveText([included, /\+\$250/]);
    for (const id of ["drew", "atomic"]) {
      const list = page.locator("#" + id + " .artist-row + .rate-inclusions");
      await expect(list.locator("li > span:first-child")).toHaveText(path === "/"
        ? ["Ceremony (1 hour)", "Cocktail hour", "Reception", "Uplighting", "Standard dance floor lighting"]
        : ["Ceremonia (1 hora)", "Cóctel", "Recepción", "Iluminación ambiental", "Iluminación estándar de la pista"]);
      const fee = id === "atomic" ? "+$250" : path === "/" ? "Included" : "Incluida";
      await expect(list.locator("strong")).toHaveText(path === "/"
        ? [fee, "1 hour", "4 hours", "Up to 25 lights", "Wash lights"]
        : [fee, "1 hora", "4 horas", "Hasta 25 luces", "Luces wash"]);
      await expect(list.locator("small")).toContainText(/same venue as your reception|mismo lugar que la recepción/);
    }
    await expect(page.locator("#drew [role=switch]")).toHaveCount(0);
    await expect(page.locator("#atomic .ceremony-option")).toContainText("+$250");
    await expect(page.locator("#faq-ceremony p")).not.toContainText("$3,000");
    await expect(rates).toHaveText(["$2,750", "$2,500"]);
    await ceremony.check();
    await expect(rates).toHaveText(["$2,750", "$2,750"]);
    await ceremony.uncheck();
    await expect(rates).toHaveText(["$2,750", "$2,500"]);
    await expect(page.locator(".backstage + #catalog")).toBeVisible();
    await expect(page.locator("#catalog .production-group dt")).toHaveCount(16);
    await expect(page.locator("#catalog .credit a")).toHaveCount(3);
    const from = path === "/" ? "From" : "Desde";
    await expect(page.locator("#booths dl > div").filter({hasText:"Lux"})).toContainText(from + " $970");
    await expect(page.locator("#booths dl > div").filter({hasText:"Glam"})).toContainText(from + " $1,670");
    await expect(page.locator("#faq-booth p")).toContainText("$970");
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
