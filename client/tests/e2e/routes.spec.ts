import { test, expect } from "@playwright/test";

const CORE_ROUTES = [
  "/",
  "/explore",
  "/virtual-dates",
  "/memories",
  "/for-friends",
  "/how-it-works",
  "/how-privacy-works",
  "/start",
  "/art-studio",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
  "/games/ludo",
  "/games/two-castles",
  "/games/dots-and-boxes",
  "/games/memory-challenge",
  "/games/tic-tac-toe",
  "/games/our-future-together",
];

test.describe("NEARLI Routes & Mobile Responsiveness", () => {
  for (const route of CORE_ROUTES) {
    test(`loads ${route} cleanly without JS errors or mobile overflow`, async ({ page }) => {
      const pageErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));

      await page.setViewportSize({ width: 390, height: 844 });
      const res = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(res?.status()).toBe(200);

      await expect(page.locator("main")).toBeVisible();
      expect(pageErrors).toEqual([]);

      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth + 2;
      });
      expect(hasOverflow).toBe(false);
    });
  }

  test("keeps /border-beam accessible in development and excludes it from /sitemap.xml", async ({
    page,
    request,
  }) => {
    const devRes = await page.goto("/border-beam", { waitUntil: "domcontentloaded" });
    expect(devRes?.status()).toBe(200);
    await expect(page.getByText(/Border Beam/i).first()).toBeVisible();

    const sitemapRes = await request.get("/sitemap.xml");
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).not.toContain("/border-beam");
  });

  test("serves SEO metadata assets (OG, Twitter, icon, manifest) and FAQPage JSON-LD", async ({
    request,
  }) => {
    for (const assetPath of ["/opengraph-image", "/twitter-image", "/icon", "/manifest.webmanifest"]) {
      const res = await request.get(assetPath);
      expect(res.status()).toBe(200);
    }

    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const html = await homeRes.text();
    expect(html).toContain('"@type":"FAQPage"');
  });
});
