import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Users, Sparkles } from "lucide-react";
import { GAMES_CATALOG } from "@/data/catalog";
import { QuestionOfTheDay } from "@/components/experiences/QuestionOfTheDay";

export const metadata: Metadata = {
  title: "For Friends — NEARLI Friends Mode",
  description:
    "Competitive games, funny dares, and low-pressure hangouts built for best friends living in different cities.",
  alternates: { canonical: "/for-friends" },
};

export default function ForFriendsPage() {
  const friendGames = GAMES_CATALOG.filter((g) => g.playable && g.tags.includes("Friends"));

  return (
    <div className="pt-28 pb-20 sm:pt-36">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="rounded-[36px] border border-lavender/50 bg-gradient-to-br from-lavender/35 via-white to-ivory p-7 sm:p-12 shadow-editorial">
          <div className="max-w-2xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender/55 px-3.5 py-1 text-xs font-semibold text-plum">
              <Users className="h-3.5 w-3.5" />
              Friends Mode
            </span>
            <h1 className="font-display text-4xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
              Built for best friends living in different cities.
            </h1>
            <p className="text-base text-muted leading-relaxed">
              No romantic prompts required. Launch a private hangout room for quick competitive matches, hilarious throwback questions, and shared sketches.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/start?mode=friends"
                className="inline-flex items-center gap-2 rounded-full bg-midnight px-6 py-3 text-sm font-semibold text-ivory hover:bg-plum"
              >
                <span>Start Friends Room</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/explore?mode=friends"
                className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-white px-6 py-3 text-sm font-semibold text-plum hover:bg-ivory"
              >
                <span>Browse All Games</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Friend Games Grid */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-3xl font-medium text-plum">
              Fan favorites for friends
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-plum">
              <Sparkles className="h-3.5 w-3.5 text-coral-deep" />
              {friendGames.length} playable now
            </span>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {friendGames.map((game) => (
              <Link
                key={game.slug}
                href={`/games/${game.slug}`}
                className="group rounded-[24px] border border-border-warm bg-white p-6 transition hover:-translate-y-1 hover:shadow-editorial flex flex-col justify-between"
              >
                <div>
                  <span className="text-3xl">{game.emoji}</span>
                  <h3 className="mt-4 font-display text-xl font-medium text-plum group-hover:text-coral-deep transition">
                    {game.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted leading-relaxed">
                    {game.shortDescription}
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-border-warm pt-3 text-xs font-semibold text-plum">
                  <span>{game.duration}</span>
                  <span className="inline-flex items-center gap-1">
                    Play Now <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Friendship Question of the Day */}
        <QuestionOfTheDay defaultMode="friends" />
      </div>
    </div>
  );
}
