import React from "react";
import type { Metadata } from "next";
import { ArtStudioClient } from "@/components/art-studio/ArtStudioClient";

export const metadata: Metadata = {
  title: "Art Studio — Draw & Colour Together | NEARLI",
  description:
    "Explore six creative modes: Free Drawing Studio, Romantic Colouring Book with 10 illustrations, timed Draw Challenges, Paint by Numbers, Little Doodles stickers, and your Artwork Gallery.",
};

export default function ArtStudioPage() {
  return <ArtStudioClient />;
}
