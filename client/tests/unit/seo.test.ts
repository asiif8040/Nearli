import { afterEach, describe, expect, it } from "vitest";
import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";
import { getSiteUrl } from "../../src/lib/utils";
import { API_BASE_URL } from "../../src/lib/apiClient";

describe("SEO & Domain Configuration", () => {
  const originalSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  afterEach(() => {
    if (originalSiteUrl === undefined) {
      delete process.env.NEXT_PUBLIC_SITE_URL;
    } else {
      process.env.NEXT_PUBLIC_SITE_URL = originalSiteUrl;
    }
  });

  it("uses the Vercel frontend domain for robots.txt and sitemap.xml by default", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    expect(getSiteUrl()).toBe("https://nearli-web.vercel.app");

    const r = robots();
    expect(r.sitemap).toBe("https://nearli-web.vercel.app/sitemap.xml");

    const s = sitemap();
    expect(s.length).toBeGreaterThan(0);
    for (const entry of s) {
      expect(entry.url.startsWith("https://nearli-web.vercel.app")).toBe(true);
      expect(entry.url).not.toContain("nearli-backend.onrender.com");
      expect(entry.url).not.toContain("/border-beam");
    }
  });

  it("rejects backend onrender.com URLs even if misconfigured in NEXT_PUBLIC_SITE_URL", () => {
    process.env.NEXT_PUBLIC_SITE_URL = "https://nearli-backend.onrender.com";
    expect(getSiteUrl()).toBe("https://nearli-web.vercel.app");
    expect(robots().sitemap).toBe("https://nearli-web.vercel.app/sitemap.xml");

    for (const entry of sitemap()) {
      expect(entry.url).not.toContain("nearli-backend.onrender.com");
      expect(entry.url.startsWith("https://nearli-web.vercel.app")).toBe(true);
    }
  });

  it("keeps API_BASE_URL pointing to the backend API and never exposes Mailjet secrets", () => {
    expect(API_BASE_URL).toMatch(/localhost:4000|nearli-backend\.onrender\.com/);
    expect(process.env.NEXT_PUBLIC_MJ_APIKEY_PUBLIC).toBeUndefined();
    expect(process.env.NEXT_PUBLIC_MJ_APIKEY_PRIVATE).toBeUndefined();
  });
});
