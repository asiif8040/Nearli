import React from "react";
import { HeroSection } from "@/components/HeroSection";
import {
  ConnectionStorySection,
  PopularGamesSection,
  VirtualDatesSection,
  SharedMemoriesSection,
  DrawTogetherShowcase,
  ModesComparisonSection,
  HowItWorksSection,
  PrivacyPromiseSection,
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
      "Long distance relationship games, virtual date ideas, and private rooms for couples and friends across any distance.",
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
      <PopularGamesSection />
      <VirtualDatesSection />
      <SharedMemoriesSection />
      <DrawTogetherShowcase />
      <ModesComparisonSection />
      <HowItWorksSection />
      <PrivacyPromiseSection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
