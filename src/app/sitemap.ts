import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";
import { GAMES_CATALOG, SEO_LANDING_PAGES } from "@/data/catalog";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const staticRoutes = [
    "",
    "/explore",
    "/virtual-dates",
    "/memories",
    "/for-friends",
    "/how-it-works",
    "/how-privacy-works",
    "/start",
    "/about",
    "/contact",
    "/privacy",
    "/terms",
    "/cookies",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const seoRoutes = Object.keys(SEO_LANDING_PAGES).map((slug) => ({
    url: `${siteUrl}/${slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.75,
  }));

  const gameRoutes = GAMES_CATALOG.filter((g) => g.playable).map((g) => ({
    url: `${siteUrl}/games/${g.slug}`,
    lastModified: new Date(),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...seoRoutes, ...gameRoutes];
}
