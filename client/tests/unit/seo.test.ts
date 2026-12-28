import { afterEach, describe, expect, it } from "vitest";
import robots from "../../src/app/robots";
import sitemap from "../../src/app/sitemap";
import manifest from "../../src/app/manifest";
import { metadata as loginMetadata } from "../../src/app/login/page";
import { metadata as signupMetadata } from "../../src/app/signup/page";
import { metadata as exploreMetadata } from "../../src/app/explore/page";
import { generateMetadata as generateGameMetadata } from "../../src/app/games/[slug]/page";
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

  it("configures manifest, auth noindex, and canonical URLs on public pages", async () => {
    const m = manifest();
    expect(m.short_name).toBe("NEARLI");
    expect(m.start_url).toBe("/");
    expect(m.theme_color).toBe("#F7F3ED");

    expect(loginMetadata.robots).toEqual({ index: false, follow: false });
    expect(signupMetadata.robots).toEqual({ index: false, follow: false });
    expect(exploreMetadata.alternates?.canonical).toBe("/explore");

    const gameMeta = await generateGameMetadata({
      params: Promise.resolve({ slug: "ludo" }),
    });
    expect(gameMeta.alternates?.canonical).toBe("https://nearli-web.vercel.app/games/ludo");
  });
});
