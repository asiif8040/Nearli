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
});
