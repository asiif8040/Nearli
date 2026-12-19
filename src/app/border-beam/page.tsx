import React from "react";
import type { Metadata } from "next";
import { PatternLibraryClient } from "@/components/border-beam/PatternLibraryClient";

export const metadata: Metadata = {
  title: "Border Beam Buttons — Pattern Library",
  description:
    "Constant-speed SVG border beam button kit with trailing glow, state transitions, groups, forms, and surface variants.",
};

export default function BorderBeamPage() {
  return <PatternLibraryClient />;
}
