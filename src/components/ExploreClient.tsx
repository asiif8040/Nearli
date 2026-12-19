"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, Users, Sparkles, Search } from "lucide-react";
import { GAMES_CATALOG, type GameCategory, type ExperienceMode } from "@/data/catalog";
import { cn } from "@/lib/utils";

const CATEGORIES: GameCategory[] = [
  "All",
  "Competitive",
  "Cooperative",
  "Puzzle",
  "Romantic",
  "Casual",
  "Friends",
];

const ACCENT_MAP = {
  coral: "from-coral/25 to-blush/50",
  lavender: "from-lavender/40 to-ivory",
  plum: "from-plum/12 to-lavender/20",
  blush: "from-blush to-ivory-deep",
  midnight: "from-midnight/12 to-lavender/25",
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

  return (
    <div className="space-y-8">
      {/* Filters Toolbar */}
      <div className="rounded-[24px] border border-border-warm bg-white p-4 sm:p-5 shadow-xs space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search games or activities..."
              className="w-full rounded-full border border-border-warm bg-ivory pl-10 pr-4 py-2.5 text-sm text-plum placeholder:text-muted/70 focus:outline-none focus:border-plum"
            />
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex rounded-full border border-border-warm bg-ivory p-1 w-fit">
            {[
              { id: "all", label: "All Modes" },
              { id: "couple", label: "Couple", icon: Heart },
              { id: "friends", label: "Friends", icon: Users },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id as ExperienceMode | "all")}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition",
                    mode === item.id
                      ? "bg-plum text-ivory"
                      : "text-muted hover:text-plum"
                  )}
                >
                  {Icon && <Icon className="h-3.5 w-3.5" />}
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 pt-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={cn(
                "rounded-full border px-4 py-1.5 text-xs font-semibold transition",
                category === cat
                  ? "border-coral bg-coral/20 text-plum"
                  : "border-border-warm bg-white text-muted hover:border-plum/30 hover:text-plum"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs font-medium text-muted">
        <span>
          Showing <strong className="text-plum">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "experience" : "experiences"}
        </span>
        <span className="inline-flex items-center gap-1 text-plum">
          <Sparkles className="h-3.5 w-3.5 text-coral-deep" />
          8 playable immediately
        </span>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-border-warm bg-white p-12 text-center space-y-3">
          <p className="font-display text-2xl text-plum">No matching activities</p>
          <p className="text-sm text-muted">
            Try clearing your search or selecting the All category.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setMode("all");
              setQuery("");
            }}
            className="mt-2 rounded-full bg-plum px-5 py-2 text-xs font-semibold text-ivory"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div
          id="games"
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
        >
          {filtered.map((game) => (
            <div
              key={game.slug}
              className="group flex h-full flex-col overflow-hidden rounded-[26px] border border-border-warm bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial"
            >
              <div
                className={cn(
                  "relative flex h-36 items-center justify-center bg-gradient-to-br",
                  ACCENT_MAP[game.accent]
                )}
              >
                <span className="text-5xl transition-transform duration-300 group-hover:scale-110">
                  {game.emoji}
                </span>
                <span className="absolute top-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[10px] font-semibold text-plum shadow-xs">
                  {game.category}
                </span>
                {!game.playable && (
                  <span className="absolute bottom-3 right-3 rounded-full bg-midnight/80 px-2.5 py-0.5 text-[10px] font-semibold text-ivory">
                    Coming soon
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-display text-xl font-medium text-plum">
                    {game.title}
                  </h2>
                  <span className="shrink-0 text-[11px] font-medium text-muted">
                    {game.duration}
                  </span>
                </div>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                  {game.shortDescription}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {game.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-ivory-deep px-2.5 py-0.5 text-[10px] font-medium text-plum/80"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-5 pt-4 border-t border-border-warm/80 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-muted">
                    {game.players}
                  </span>
                  {game.playable ? (
                    <Link
                      href={`/games/${game.slug}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-plum px-5 py-2 text-xs font-semibold text-ivory transition hover:bg-midnight"
                    >
                      <span>Play Now</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="rounded-full border border-border-warm bg-ivory px-4 py-1.5 text-xs font-semibold text-muted">
                      In Development
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
