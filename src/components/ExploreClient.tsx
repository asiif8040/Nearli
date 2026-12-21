"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  Heart,
  Play,
  Puzzle,
  Search,
  Smile,
  Sparkles,
  Trophy,
  Users,
  UsersRound,
} from "lucide-react";
import {
  GAMES_CATALOG,
  type ExperienceMode,
  type GameCategory,
} from "@/data/catalog";
import { GameThumbnail } from "./GameThumbnail";
import { cn } from "@/lib/utils";

const CATEGORIES: {
  id: GameCategory;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "All", icon: Sparkles },
  { id: "Competitive", icon: Trophy },
  { id: "Cooperative", icon: Users },
  { id: "Puzzle", icon: Puzzle },
  { id: "Romantic", icon: Heart },
  { id: "Casual", icon: Smile },
  { id: "Friends", icon: UsersRound },
];

const CATEGORY_ICON_MAP: Record<Exclude<GameCategory, "All">, React.ComponentType<{ className?: string }>> = {
  Competitive: Trophy,
  Cooperative: Users,
  Puzzle: Puzzle,
  Romantic: Heart,
  Casual: Smile,
  Friends: UsersRound,
};

export function ExploreClient({
  initialCategory = "All",
  initialMode = "all",
}: {
  initialCategory?: GameCategory;
  initialMode?: ExperienceMode | "all";
}) {
  const [category, setCategory] = useState<GameCategory>(initialCategory);
  const [mode, setMode] = useState<ExperienceMode | "all">(initialMode);
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return GAMES_CATALOG.filter((game) => {
      const catMatch =
        category === "All" ||
        game.category === category ||
        game.tags.includes(category);
      const modeMatch = mode === "all" || game.modeSupport.includes(mode);
      const q = query.trim().toLowerCase();
      const textMatch =
        !q ||
        game.title.toLowerCase().includes(q) ||
        game.shortDescription.toLowerCase().includes(q) ||
        game.category.toLowerCase().includes(q);
      return catMatch && modeMatch && textMatch;
    });
  }, [category, mode, query]);

  const showFeatured = category === "All" && mode === "all" && !query.trim();
  const featuredGame = GAMES_CATALOG.find((g) => g.slug === "ludo") ?? GAMES_CATALOG[0];

  return (
    <div className="space-y-9">
      {/* Featured Game Spotlight */}
      {showFeatured && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="group overflow-hidden rounded-[28px] border border-sand bg-pure-white shadow-[0_18px_45px_-28px_rgba(48,40,35,0.25)] grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="relative lg:col-span-7 h-56 sm:h-64 lg:h-auto min-h-[240px]">
            <GameThumbnail slug={featuredGame.slug} />
            <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-espresso/90 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-warm-ivory">
              <Sparkles className="h-3 w-3 text-[#E98AB8]" />
              Featured
            </span>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-center p-6 sm:p-9 space-y-4">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#F5D5E5] px-3 py-1 text-[11px] font-semibold text-[#C91670]">
              <Trophy className="h-3 w-3" />
              {featuredGame.category}
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.025em] text-espresso">
              {featuredGame.title}
            </h2>
            <p className="text-sm leading-relaxed text-muted-brown">
              Classic 15×15 board with four tokens each, colour selection, CSPRNG 3D dice, and block-by-block hopping animations.
            </p>
            <div className="flex items-center gap-4 text-xs font-medium text-muted-brown pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                {featuredGame.players}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {featuredGame.duration}
              </span>
            </div>
            <div className="pt-2">
              <Link
                href={`/games/${featuredGame.slug}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-7 py-3 text-sm font-semibold text-pure-white shadow-[0_12px_26px_-12px_rgba(201,22,112,0.7)] transition hover:bg-[#A6115B]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span>Play Now</span>
              </Link>
            </div>
          </div>
        </motion.div>
      )}

      {/* Filters Toolbar */}
      <div className="rounded-[24px] border border-sand bg-pure-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-brown" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search games or activities…"
              className="w-full rounded-full border border-sand bg-warm-ivory pl-10 pr-4 py-2.5 text-sm text-espresso placeholder:text-muted-brown/70 focus:outline-none focus:border-[#C91670]"
            />
          </div>

          <div className="inline-flex rounded-full border border-sand bg-warm-ivory p-1 w-fit">
            {[
              { id: "all", label: "All Modes" },
              { id: "couple", label: "Couple", icon: Heart },
              { id: "friends", label: "Friends", icon: UsersRound },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id as ExperienceMode | "all")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                    mode === item.id
                      ? "bg-[#C91670] text-pure-white"
                      : "text-muted-brown hover:text-espresso"
                  )}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {CATEGORIES.map(({ id, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                category === id
                  ? "border-[#C91670] bg-[#F5D5E5]/70 text-[#C91670]"
                  : "border-sand bg-pure-white text-muted-brown hover:border-espresso/40 hover:text-espresso"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{id}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs font-medium text-muted-brown">
        <span>
          Showing <strong className="text-espresso">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "experience" : "experiences"}
        </span>
        <span className="inline-flex items-center gap-1.5 text-espresso">
          <Sparkles className="h-3.5 w-3.5 text-[#C91670]" />
          8 playable now
        </span>
      </div>

      {/* Cards Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-sand bg-pure-white p-12 text-center space-y-3">
          <p className="font-display text-2xl text-espresso">No matching activities</p>
          <p className="text-sm text-muted-brown">
            Try clearing your search or selecting the All category.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setMode("all");
              setQuery("");
            }}
            className="mt-2 rounded-full bg-[#C91670] px-5 py-2 text-xs font-semibold text-pure-white cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          id="games"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((game, idx) => {
            const CatIcon = CATEGORY_ICON_MAP[game.category];
            return (
              <motion.div
                key={game.slug}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.2) }}
              >
                <div className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-sand bg-pure-white transition-all duration-300 hover:-translate-y-1 hover:border-[#C91670]/45 hover:shadow-[0_22px_45px_-26px_rgba(48,40,35,0.28)]">
                  {/* Custom Illustrated Game Thumbnail */}
                  <div className="relative h-44 w-full border-b border-sand/60">
                    <GameThumbnail slug={game.slug} />
                    <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-pure-white/92 px-2.5 py-1 text-[10px] font-semibold text-espresso shadow-xs backdrop-blur-xs">
                      <CatIcon className="h-3 w-3 text-[#C91670]" />
                      {game.category}
                    </span>
                    {!game.playable && (
                      <span className="absolute bottom-3 right-3 rounded-full bg-espresso/85 px-2.5 py-0.5 text-[10px] font-semibold text-warm-ivory">
                        Coming soon
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="font-display text-xl font-semibold text-espresso">
                      {game.title}
                    </h2>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted-brown line-clamp-2">
                      {game.shortDescription}
                    </p>

                    <div className="mt-4 flex items-center gap-4 text-[11px] font-medium text-muted-brown">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" />
                        {game.players}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {game.duration}
                      </span>
                    </div>

                    <div className="mt-4 pt-3.5 border-t border-sand/60 flex items-center justify-end">
                      {game.playable ? (
                        <Link
                          href={`/games/${game.slug}`}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-espresso py-2.5 text-xs font-semibold text-warm-ivory transition group-hover:bg-[#C91670]"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          <span>Play Now</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </Link>
                      ) : (
                        <span className="inline-flex w-full items-center justify-center rounded-full border border-sand bg-warm-ivory py-2 text-xs font-semibold text-muted-brown">
                          In Development
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
