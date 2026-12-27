"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  CalendarHeart,
  Camera,
  Castle,
  Dice5,
  Flame,
  Grid2X2,
  Grid3X3,
  HeartHandshake,
  KeyRound,
  Palette,
  PenTool,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { GAMES_CATALOG, type GameItem } from "@/data/catalog";
import { cn } from "@/lib/utils";

interface RoomActivityGalleryProps {
  activeActivity: string;
  onSelectActivity: (slug: string) => void;
}

const SLUG_ICON: Record<string, LucideIcon> = {
  "our-future-together": HeartHandshake,
  "would-you-rather": HeartHandshake,
  "truth-or-dare": Flame,
  "secret-word": KeyRound,
  "tic-tac-toe": Grid3X3,
  ludo: Dice5,
  "dots-and-boxes": Grid2X2,
  "memory-challenge": Brain,
  "two-castles": Castle,
  "date-wheel": CalendarHeart,
};

interface CategoryGroup {
  id: string;
  label: string;
  subtitle: string;
  icon: LucideIcon;
  badgeTint: string;
  cardHoverTint: string;
  slugs: string[];
}

const CATEGORY_GROUPS: CategoryGroup[] = [
  {
    id: "connect",
    label: "Connect",
    subtitle: "Romantic conversation and connection",
    icon: HeartHandshake,
    badgeTint: "bg-[#FDF2F6] text-[#C91670] border-[#F5D5E5]",
    cardHoverTint: "hover:border-[#C91670]/55 hover:bg-[#FDF5F8]",
    slugs: ["would-you-rather", "truth-or-dare", "secret-word"],
  },
  {
    id: "play",
    label: "Play",
    subtitle: "Live multiplayer games for two",
    icon: Dice5,
    badgeTint: "bg-[#F7F3ED] text-[#8E5D47] border-[#E4D6C8]",
    cardHoverTint: "hover:border-[#C91670]/50 hover:bg-[#FFFDF9]",
    slugs: ["tic-tac-toe", "ludo", "dots-and-boxes", "memory-challenge", "two-castles"],
  },
  {
    id: "memories",
    label: "Create Memories",
    subtitle: "Shared creative activities and keepsakes",
    icon: Sparkles,
    badgeTint: "bg-[#F9EFF4] text-[#A6115B] border-[#E98AB8]/50",
    cardHoverTint: "hover:border-[#C91670]/55 hover:bg-[#FDF5F8]",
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
    <motion.section
      aria-label="Room activities"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="rounded-[28px] border border-sand/90 bg-pure-white p-5 sm:p-7 shadow-editorial space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-sand/70 pb-5">
        <div className="space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
            Shared Activities
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-espresso">
            What shall we do together?
          </h2>
          <p className="text-sm text-muted-brown">
            A little playtime, a little romance, a lot of memories.
          </p>
        </div>
        <span className="self-start sm:self-end rounded-full border border-sand/80 bg-warm-ivory px-3.5 py-1 text-[11px] font-medium text-muted-brown">
          Tap any card to open together
        </span>
      </div>

      <div className="space-y-8">
        {CATEGORY_GROUPS.map((group, groupIdx) => {
          const items = group.slugs
            .map((slug) => playableBySlug.get(slug))
            .filter((item): item is GameItem => Boolean(item));

          if (items.length === 0 && group.id !== "memories") return null;
          const GroupIcon = group.icon;

          return (
            <motion.div
              key={group.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: prefersReducedMotion ? 0 : groupIdx * 0.06 }}
              className="space-y-3.5"
            >
              <div className="flex items-center justify-between gap-3 border-b border-sand/45 pb-2.5">
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg border",
                      group.badgeTint
                    )}
                  >
                    <GroupIcon className="h-3.5 w-3.5" />
                  </span>
                  <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-espresso">
                    {group.label}
                  </h3>
                </div>
                <span className="text-xs text-muted-brown hidden sm:inline">
                  {group.subtitle}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                {items.map((game, itemIdx) => {
                  const Icon = SLUG_ICON[game.slug] || Sparkles;
                  const isActive = activeActivity === game.slug;

                  return (
                    <motion.button
                      key={game.slug}
                      type="button"
                      onClick={() => onSelectActivity(game.slug)}
                      aria-pressed={isActive}
                      initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.24,
                        delay: prefersReducedMotion ? 0 : itemIdx * 0.035,
                      }}
                      whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                      whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                      className={cn(
                        "group relative flex min-h-[96px] items-start gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2",
                        isActive
                          ? "border-[#C91670] bg-[#FDF5F8] shadow-[0_12px_28px_-16px_rgba(201,22,112,0.55)]"
                          : cn(
                              "border-sand/85 bg-warm-ivory/60 hover:shadow-[0_14px_30px_-18px_rgba(48,40,35,0.22)]",
                              group.cardHoverTint
                            )
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-200",
                          isActive
                            ? "border-[#C91670]/30 bg-[#C91670] text-pure-white shadow-xs"
                            : cn(
                                group.badgeTint,
                                "group-hover:scale-105 group-hover:-rotate-3 group-hover:border-[#C91670]/45"
                              )
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-base sm:text-lg font-medium tracking-[-0.01em] text-espresso group-hover:text-[#C91670] transition-colors">
                            {game.title}
                          </span>
                          {isActive ? (
                            <span className="shrink-0 rounded-full bg-[#C91670] px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-pure-white">
                              Active
                            </span>
                          ) : (
                            <span className="shrink-0 text-[10px] font-medium text-muted-brown/80">
                              {game.duration}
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
                  SHARED_EXPERIENCES.map((exp, expIdx) => {
                    const Icon = exp.icon;
                    return (
                      <motion.div
                        key={exp.href}
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.24,
                          delay: prefersReducedMotion ? 0 : (items.length + expIdx) * 0.035,
                        }}
                        whileHover={prefersReducedMotion ? undefined : { y: -3 }}
                        whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                      >
                        <Link
                          href={exp.href}
                          className="group flex h-full min-h-[96px] items-start gap-3.5 rounded-2xl border border-sand/85 bg-warm-ivory/60 p-4 text-left transition-all duration-200 hover:border-[#C91670]/55 hover:bg-[#FDF5F8] hover:shadow-[0_14px_30px_-18px_rgba(48,40,35,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2"
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-200",
                              group.badgeTint,
                              "group-hover:scale-105 group-hover:-rotate-3 group-hover:border-[#C91670]/45"
                            )}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-base sm:text-lg font-medium tracking-[-0.01em] text-espresso group-hover:text-[#C91670] transition-colors">
                                {exp.title}
                              </span>
                              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-brown group-hover:text-[#C91670] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                            </div>
                            <p className="text-xs leading-relaxed text-muted-brown">
                              {exp.description}
                            </p>
                          </div>
                        </Link>
                      </motion.div>
                    );
                  })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}
