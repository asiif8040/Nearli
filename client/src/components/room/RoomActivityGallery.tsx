"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Camera,
  Castle,
  Compass,
  Dices,
  Flame,
  Grid3X3,
  Heart,
  HeartHandshake,
  KeyRound,
  Palette,
  PenTool,
  Sparkles,
  SquareDot,
  type LucideIcon,
} from "lucide-react";
import { GAMES_CATALOG, type GameItem } from "@/data/catalog";
import { cn } from "@/lib/utils";

interface RoomActivityGalleryProps {
  activeActivity: string;
  onSelectActivity: (slug: string) => void;
}

const SLUG_ICON: Record<string, LucideIcon> = {
  "our-future-together": Heart,
  "would-you-rather": HeartHandshake,
  "truth-or-dare": Flame,
  "secret-word": KeyRound,
  "tic-tac-toe": Grid3X3,
  ludo: Dices,
  "dots-and-boxes": SquareDot,
  "memory-challenge": Sparkles,
  "two-castles": Castle,
  "date-wheel": Compass,
};

interface CategoryGroup {
  id: string;
  label: string;
  subtitle: string;
  slugs: string[];
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "connect",
    label: "Connect",
    subtitle: "Warm conversations & prompts",
    slugs: ["would-you-rather", "truth-or-dare", "secret-word"],
  },
  {
    id: "play",
    label: "Play",
    subtitle: "Live two-player games",
    slugs: ["tic-tac-toe", "ludo", "dots-and-boxes", "memory-challenge", "two-castles"],
  },
  {
    id: "memories",
    label: "Create Memories",
    subtitle: "Interactive dates, art & shared keepsakes",
    slugs: ["our-future-together", "date-wheel"],
  },
];

const SHARED_EXPERIENCES = [
  {
    href: "/memories#photobooth",
    title: "Photobooth",
    description: "Snap a keepsake strip together while your room stays open.",
    icon: Camera,
  },
  {
    href: "/memories#draw",
    title: "Shared Canvas",
    description: "Sketch side by side and save your artwork to Memories.",
    icon: PenTool,
  },
  {
    href: "/art-studio",
    title: "Art Studio",
    description: "Colouring book, timed draw challenges & little doodles.",
    icon: Palette,
  },
  {
    href: "/memories",
    title: "Memories Scrapbook",
    description: "Browse saved photos, letters, and drawings together.",
    icon: BookOpen,
  },
];

export function RoomActivityGallery({
  activeActivity,
  onSelectActivity,
}: RoomActivityGalleryProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const playableBySlug = new Map(
    GAMES_CATALOG.filter((g) => g.playable).map((g) => [g.slug, g])
  );

  return (
    <section
      aria-label="Room activities"
      className="rounded-[28px] border border-sand bg-pure-white p-5 sm:p-7 shadow-editorial space-y-7"
    >
      <div className="space-y-1.5 border-b border-sand/70 pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
          Shared Activities
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-espresso">
          What shall we do together?
        </h2>
        <p className="text-sm text-muted-brown">
          A little playtime, a little romance, a lot of memories.
        </p>
      </div>

      <div className="space-y-7">
        {CATEGORY_GROUPS.map((group) => {
          const items = group.slugs
            .map((slug) => playableBySlug.get(slug))
            .filter((item): item is GameItem => Boolean(item));

          if (items.length === 0 && group.id !== "memories") return null;

          return (
            <div key={group.id} className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-medium text-espresso">
                  {group.label}
                </h3>
                <span className="text-xs text-muted-brown">{group.subtitle}</span>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {items.map((game) => {
                  const Icon = SLUG_ICON[game.slug] || Sparkles;
                  const isActive = activeActivity === game.slug;

                  return (
                    <motion.button
                      key={game.slug}
                      type="button"
                      onClick={() => onSelectActivity(game.slug)}
                      aria-pressed={isActive}
                      whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
                      transition={{ duration: 0.18 }}
                      className={cn(
                        "group relative flex min-h-[88px] items-start gap-3.5 rounded-2xl border p-4 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2",
                        isActive
                          ? "border-[#C91670] bg-[#FDF5F8] shadow-xs"
                          : "border-sand bg-warm-ivory/65 hover:border-[#E98AB8] hover:bg-[#FFFDF9]"
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors",
                          isActive
                            ? "border-[#C91670]/30 bg-[#C91670] text-pure-white"
                            : "border-sand bg-pure-white text-[#C91670] group-hover:border-[#E98AB8]"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-base sm:text-lg font-medium text-espresso group-hover:text-[#C91670] transition-colors">
                            {game.title}
                          </span>
                          {isActive && (
                            <span className="shrink-0 rounded-full bg-[#C91670] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-pure-white">
                              Active
                            </span>
                          )}
                        </div>
                        <p className="text-xs leading-relaxed text-muted-brown">
                          {game.shortDescription}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}

                {group.id === "memories" &&
                  SHARED_EXPERIENCES.map((exp) => {
                    const Icon = exp.icon;
                    return (
                      <Link
                        key={exp.href}
                        href={exp.href}
                        className="group flex min-h-[88px] items-start gap-3.5 rounded-2xl border border-sand bg-warm-ivory/65 p-4 text-left transition-colors hover:border-[#E98AB8] hover:bg-[#FFFDF9] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2"
                      >
                        <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sand bg-pure-white text-[#C91670] group-hover:border-[#E98AB8] transition-colors">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-base sm:text-lg font-medium text-espresso group-hover:text-[#C91670] transition-colors">
                              {exp.title}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-brown group-hover:text-[#C91670] transition-colors" />
                          </div>
                          <p className="text-xs leading-relaxed text-muted-brown">
                            {exp.description}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
