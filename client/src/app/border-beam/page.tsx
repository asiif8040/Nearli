import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PatternLibraryClient } from "@/components/border-beam/PatternLibraryClient";

export const metadata: Metadata = {
  title: "Border Beam Buttons — Pattern Library",
  description:
    "Constant-speed SVG border beam button kit with trailing glow, state transitions, groups, forms, and surface variants.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function BorderBeamPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  return <PatternLibraryClient />;
}
