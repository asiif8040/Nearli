import React from "react";
import { HeroSection } from "@/components/HeroSection";
import {
  ConnectionStorySection,
  ExploreCategoriesSection,
  PopularGamesSection,
  VirtualDatesSection,
  SharedMemoriesSection,
  HowItWorksSection,
  ModesComparisonSection,
  WhyAndTrustSection,
  FaqSection,
  FinalCtaSection,
} from "@/components/HomeSections";
import { getSiteUrl } from "@/lib/utils";

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "NEARLI",
    url: getSiteUrl(),
    applicationCategory: "LifestyleApplication",
    description:
      "A private digital togetherness platform where couples and friends play games, talk, and create shared memories across any distance.",
    operatingSystem: "Web",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <HeroSection />
      <ConnectionStorySection />
      <ExploreCategoriesSection />
      <PopularGamesSection />
      <VirtualDatesSection />
      <SharedMemoriesSection />
      <HowItWorksSection />
      <ModesComparisonSection />
      <WhyAndTrustSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
