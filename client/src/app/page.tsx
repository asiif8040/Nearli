import React from "react";
import type { Metadata } from "next";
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
import { FAQ_ITEMS } from "@/data/catalog";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function serializeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

export default function HomePage() {
  const siteUrl = getSiteUrl();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "NEARLI",
    url: siteUrl,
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

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(faqJsonLd) }}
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
