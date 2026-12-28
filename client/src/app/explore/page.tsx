import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ExploreClient } from "@/components/ExploreClient";
import type { GameCategory } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Explore Games & Activities",
  description:
    "Filter and play two-player games, virtual date experiences, and creative shared tools crafted for couples and friends on NEARLI.",
  alternates: { canonical: "/explore" },
};

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; mode?: string }>;
}) {
  const params = await searchParams;
  const validCategories: GameCategory[] = [
    "All",
    "Competitive",
    "Cooperative",
    "Puzzle",
    "Romantic",
    "Casual",
    "Friends",
  ];
  const initialCategory = validCategories.includes(params.category as GameCategory)
    ? (params.category as GameCategory)
    : "All";
  const initialMode =
    params.mode === "couple" || params.mode === "friends" ? params.mode : "all";

  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
              Explore NEARLI
            </p>
            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
              Pick something playful for tonight.
            </h1>
            <p className="text-base text-muted leading-relaxed">
              Every game here runs directly in your browser with clear instructions and instant rematches. Want a private space for just the two of you? Open a room anytime.
            </p>
          </div>

          <Link
            href="/start"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-midnight"
          >
            <span>Create Private Room</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ExploreClient initialCategory={initialCategory} initialMode={initialMode} />
      </div>
    </div>
  );
}
