import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/data/catalog";
import { SEOLandingView } from "@/components/SEOLandingView";

const page = SEO_LANDING_PAGES["long-distance-relationship-activities"];
export const metadata: Metadata = {
  title: page.metaTitle,
  description: page.metaDescription,
  alternates: { canonical: `/${page.slug}` },
};
export default function Page() {
  return <SEOLandingView page={page} />;
}
