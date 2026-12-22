import React from "react";
import type { Metadata } from "next";
import { HowPrivacyWorksClient } from "@/components/privacy/HowPrivacyWorksClient";

export const metadata: Metadata = {
  title: "How Privacy Works — Just Between You Two",
  description:
    "Read how NEARLI keeps your video calls, photos, messages, and private rooms safe, temporary, and free of advertising trackers.",
  alternates: { canonical: "/how-privacy-works" },
};

export default function HowPrivacyWorksPage() {
  return <HowPrivacyWorksClient />;
}
