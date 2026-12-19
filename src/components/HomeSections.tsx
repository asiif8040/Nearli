"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import { ArrowUpRight, Plus, Minus, Camera, PenTool, BookOpen, Calendar, Mail } from "lucide-react";
import { GAMES_CATALOG, FAQ_ITEMS } from "@/data/catalog";
import { cn, formatTimeInZone, getDayPeriodInZone } from "@/lib/utils";
import { SwissDateWheel } from "./SwissDateWheel";

const CITY_PRESETS = [
  {
    id: "mumbai-london",
    label: "Mumbai / London",
    a: { name: "Mumbai", tz: "Asia/Kolkata" },
    b: { name: "London", tz: "Europe/London" },
  },
  {
    id: "nyc-tokyo",
    label: "New York / Tokyo",
    a: { name: "New York", tz: "America/New_York" },
    b: { name: "Tokyo", tz: "Asia/Tokyo" },
  },
  {
    id: "sf-berlin",
    label: "SF / Berlin",
    a: { name: "San Francisco", tz: "America/Los_Angeles" },
    b: { name: "Berlin", tz: "Europe/Berlin" },
  },
];

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono text-espresso">{num}</span>
      <span className="h-[1px] w-6 bg-sand" />
      <span>{label}</span>
    </div>
  );
}

/* ---------------------------------------------------
 * 01 — TWO CITIES, ONE CONNECTION
 * --------------------------------------------------- */
export function ConnectionStorySection() {
  const [presetId, setPresetId] = useState(CITY_PRESETS[0].id);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const preset = CITY_PRESETS.find((p) => p.id === presetId) ?? CITY_PRESETS[0];

  return (
    <section className="py-20 sm:py-28 lg:py-32 border-b border-sand/60 bg-warm-ivory">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-end mb-14">
          <div className="lg:col-span-7 space-y-4">
            <Eyebrow num="01" label="Connection" />
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] leading-[1.02] text-espresso"
            >
              Two cities. One room.
            </motion.h2>
          </div>

          <div className="lg:col-span-5 flex flex-wrap gap-2 lg:justify-end">
            {CITY_PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPresetId(item.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors border",
                  presetId === item.id
                    ? "bg-espresso text-warm-ivory border-espresso"
                    : "bg-transparent text-muted-brown border-sand hover:border-espresso hover:text-espresso"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Hairline 12-column connection composition */}
        <div className="grid grid-cols-1 md:grid-cols-12 items-center gap-8 border-t border-b border-sand/70 py-12 sm:py-16">
          <motion.div
            initial={{ opacity: 0, x: -18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="md:col-span-4 space-y-1"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
              {now ? getDayPeriodInZone(preset.a.tz, now) : "Local time"}
            </p>
            <p className="font-display text-3xl sm:text-4xl font-semibold text-espresso">
              {preset.a.name}
            </p>
            <p className="font-display text-4xl sm:text-5xl font-normal text-taupe tabular-nums pt-2">
              {now ? formatTimeInZone(preset.a.tz, now) : "—"}
            </p>
          </motion.div>

          {/* Self-drawing SVG path */}
          <div className="md:col-span-4 flex flex-col items-center">
            <svg
              viewBox="0 0 320 90"
              fill="none"
              className="w-full max-w-[300px] h-20 overflow-visible"
              aria-hidden="true"
            >
              <motion.path
                key={presetId}
                d="M 12 68 C 95 6, 225 6, 308 68"
                stroke="#302823"
                strokeWidth="1.25"
                strokeDasharray="4 6"
                initial={{ pathLength: 0, opacity: 0.3 }}
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 1.35, ease: "easeInOut" }}
              />
              <circle cx="12" cy="68" r="5" fill="#D8AAA5" />
              <circle cx="308" cy="68" r="5" fill="#302823" />
              <circle cx="160" cy="21" r="3" fill="#AA9788" />
            </svg>
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-brown">
              Live IANA clocks · Shared link
            </span>
          </div>

          <motion.div
            initial={{ opacity: 0, x: 18 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="md:col-span-4 space-y-1 md:text-right"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
              {now ? getDayPeriodInZone(preset.b.tz, now) : "Local time"}
            </p>
            <p className="font-display text-3xl sm:text-4xl font-semibold text-espresso">
              {preset.b.name}
            </p>
            <p className="font-display text-4xl sm:text-5xl font-normal text-taupe tabular-nums pt-2">
              {now ? formatTimeInZone(preset.b.tz, now) : "—"}
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 02 — PLAY TOGETHER (Editorial Asymmetrical Grid)
 * --------------------------------------------------- */
const TONE_BG = [
  "bg-soft-nude/85",
  "bg-pure-white",
  "bg-soft-lavender/45",
  "bg-dusty-rose/35",
  "bg-espresso text-warm-ivory",
  "bg-pure-white",
  "bg-soft-nude/60",
  "bg-sand/45",
];

export function PopularGamesSection() {
  const playable = GAMES_CATALOG.filter((g) => g.playable);

  return (
    <section id="games" className="py-20 sm:py-28 lg:py-32 border-b border-sand/60 bg-warm-ivory">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-end mb-14">
          <div className="lg:col-span-7 space-y-4">
            <Eyebrow num="02" label="Play Together" />
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6 }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] leading-[1.02] text-espresso"
            >
              Eight games. Zero lobbies.
            </motion.h2>
          </div>
          <div className="lg:col-span-5 flex lg:justify-end">
            <Link
              href="/explore"
              className="group inline-flex items-center gap-2 border-b border-espresso pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition hover:text-muted-brown hover:border-muted-brown"
            >
              <span>All 10 titles</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>

        {/* Asymmetrical Editorial Grid with alternating directional reveals */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12">
          {playable.map((game, idx) => {
            const isDark = idx === 4;
            const colSpan =
              idx === 0 || idx === 4
                ? "lg:col-span-6"
                : "lg:col-span-3";
            const enterOffset =
              idx % 3 === 0
                ? { x: -20, y: 12 }
                : idx % 3 === 1
                  ? { x: 0, y: 24 }
                  : { x: 20, y: 12 };

            return (
              <motion.div
                key={game.slug}
                initial={{ opacity: 0, ...enterOffset }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: Math.min(idx * 0.05, 0.25),
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={colSpan}
              >
                <Link
                  href={`/games/${game.slug}`}
                  className={cn(
                    "group relative flex h-full min-h-[240px] flex-col justify-between border border-sand/70 p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 hover:border-espresso/45 hover:shadow-editorial overflow-hidden",
                    TONE_BG[idx % TONE_BG.length]
                  )}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={cn(
                        "font-mono text-[11px] tracking-[0.14em]",
                        isDark ? "text-warm-ivory/50" : "text-muted-brown"
                      )}
                    >
                      0{idx + 1}
                    </span>
                    <span
                      className={cn(
                        "text-[10px] font-medium uppercase tracking-[0.16em]",
                        isDark ? "text-warm-ivory/60" : "text-muted-brown"
                      )}
                    >
                      {game.duration}
                    </span>
                  </div>

                  <div className="my-6 flex items-center justify-center">
                    <span className="text-5xl transition-transform duration-500 ease-out group-hover:scale-115 group-hover:-rotate-3">
                      {game.emoji}
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-3 pt-4 border-t border-current/12">
                    <div>
                      <h3
                        className={cn(
                          "font-display text-xl font-semibold tracking-[-0.02em] transition-transform duration-300 group-hover:translate-x-0.5",
                          isDark ? "text-warm-ivory" : "text-espresso"
                        )}
                      >
                        {game.title}
                      </h3>
                      <p
                        className={cn(
                          "mt-0.5 text-[11px] uppercase tracking-[0.14em]",
                          isDark ? "text-warm-ivory/55" : "text-muted-brown"
                        )}
                      >
                        {game.category}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300",
                        isDark
                          ? "border-warm-ivory/25 text-warm-ivory group-hover:bg-warm-ivory group-hover:text-espresso"
                          : "border-espresso/20 text-espresso group-hover:bg-espresso group-hover:text-warm-ivory"
                      )}
                    >
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 03 — VIRTUAL DATES (Signature Spinning Wheel)
 * --------------------------------------------------- */
export function VirtualDatesSection() {
  return (
    <section
      id="date-wheel"
      className="py-20 sm:py-28 lg:py-32 border-b border-sand/60 bg-soft-nude/40"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-6">
            <Eyebrow num="03" label="Virtual Dates" />
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6 }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.035em] leading-[1.03] text-espresso"
            >
              Let chance plan tonight.
            </motion.h2>
            <p className="text-base text-muted-brown max-w-sm leading-relaxed">
              Spin for an instant date idea — from movie nights to deep conversations.
            </p>

            <div className="pt-4 border-t border-sand/80 grid grid-cols-2 gap-y-2.5 gap-x-4 text-xs font-medium text-espresso/85">
              {[
                "Movie Night",
                "Ask Each Other",
                "Play a Game",
                "Virtual Dinner",
                "Random Challenge",
                "Memory Time",
                "Deep Conversation",
                "Surprise Activity",
              ].map((item) => (
                <span key={item} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-dusty-rose" />
                  {item}
                </span>
              ))}
            </div>

            <div className="pt-2">
              <Link
                href="/virtual-dates"
                className="group inline-flex items-center gap-2 border-b border-espresso pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-espresso"
              >
                <span>Open Date Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 flex justify-center">
            <SwissDateWheel />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 04 — SHARED MEMORIES (Parallax Collage)
 * --------------------------------------------------- */
export function SharedMemoriesSection() {
  const ref = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const colAY = useTransform(scrollYProgress, [0, 1], [32, -28]);
  const colBY = useTransform(scrollYProgress, [0, 1], [-18, 30]);

  const items = [
    { icon: Camera, title: "Photobooth", meta: "Camera & frames", href: "/memories#photobooth", bg: "bg-pure-white" },
    { icon: BookOpen, title: "Scrapbook", meta: "Notes & photos", href: "/memories#scrapbook", bg: "bg-soft-nude" },
    { icon: Calendar, title: "Countdown", meta: "Next reunion", href: "/memories#countdown", bg: "bg-soft-lavender/50" },
    { icon: Mail, title: "Open When", meta: "Sealed letters", href: "/memories#letters", bg: "bg-dusty-rose/40" },
  ];

  return (
    <section
      ref={ref}
      className="py-20 sm:py-28 lg:py-32 border-b border-sand/60 bg-warm-ivory overflow-hidden"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-5">
            <Eyebrow num="04" label="Memories" />
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6 }}
              className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.035em] leading-[1.03] text-espresso"
            >
              Keep what matters.
            </motion.h2>
            <p className="text-base text-muted-brown max-w-sm leading-relaxed">
              Snapshots, notes, reunion countdowns, and sealed letters — saved privately on your device.
            </p>
            <div className="pt-2">
              <Link
                href="/memories"
                className="group inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-warm-ivory transition hover:bg-espresso/88"
              >
                <span>Open Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Parallax Editorial Collage */}
          <div className="lg:col-span-7 grid grid-cols-2 gap-5 sm:gap-7">
            <motion.div style={{ y: colAY }} className="space-y-5 sm:space-y-7 pt-6">
              {items.slice(0, 2).map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "group block border border-sand p-6 sm:p-8 aspect-[4/5] flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial",
                      item.bg
                    )}
                  >
                    <Icon className="h-6 w-6 text-espresso/80 transition-transform duration-300 group-hover:scale-110" />
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-brown">
                        {item.meta}
                      </p>
                      <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-espresso">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </motion.div>

            <motion.div style={{ y: colBY }} className="space-y-5 sm:space-y-7">
              {items.slice(2, 4).map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={cn(
                      "group block border border-sand p-6 sm:p-8 aspect-[4/5] flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial",
                      item.bg
                    )}
                  >
                    <Icon className="h-6 w-6 text-espresso/80 transition-transform duration-300 group-hover:scale-110" />
                    <div>
                      <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-muted-brown">
                        {item.meta}
                      </p>
                      <h3 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-espresso">
                        {item.title}
                      </h3>
                    </div>
                  </Link>
                );
              })}
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 05 — DRAW TOGETHER (Animated SVG Brush Strokes)
 * --------------------------------------------------- */
export function DrawTogetherShowcase() {
  return (
    <section className="py-20 sm:py-28 border-b border-sand/60 bg-pure-white">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 order-2 lg:order-1">
            <div className="relative border border-sand bg-warm-ivory p-6 sm:p-10 aspect-[16/9] flex items-center justify-center overflow-hidden">
              <span className="absolute top-4 left-4 text-[10px] font-medium uppercase tracking-[0.16em] text-muted-brown">
                Live sketch preview
              </span>
              <svg
                viewBox="0 0 600 260"
                fill="none"
                className="w-full h-full max-w-xl"
                aria-label="Animated continuous line sketch showing two linked silhouettes and an arc"
              >
                {/* Continuous expressive stroke 1 */}
                <motion.path
                  d="M 80 190 C 120 90, 210 70, 250 140 C 280 190, 340 60, 410 110 C 460 145, 500 120, 525 85"
                  stroke="#302823"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.8, ease: "easeInOut" }}
                />
                {/* Dusty rose accent stroke */}
                <motion.path
                  d="M 150 205 Q 300 40 455 188"
                  stroke="#D8AAA5"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.5, delay: 0.5, ease: "easeInOut" }}
                />
                {/* Soft lavender circle flourish */}
                <motion.circle
                  cx="300"
                  cy="92"
                  r="22"
                  stroke="#AA9788"
                  strokeWidth="1.6"
                  strokeDasharray="3 5"
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.4 }}
                  transition={{ duration: 1.1, delay: 0.9 }}
                />
                <motion.circle
                  cx="80"
                  cy="190"
                  r="5"
                  fill="#302823"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                />
                <motion.circle
                  cx="525"
                  cy="85"
                  r="5"
                  fill="#D8AAA5"
                  initial={{ scale: 0 }}
                  whileInView={{ scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 1.75 }}
                />
              </svg>
            </div>
          </div>

          <div className="lg:col-span-5 order-1 lg:order-2 space-y-5">
            <Eyebrow num="05" label="Draw Together" />
            <motion.h2
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6 }}
              className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.035em] leading-[1.03] text-espresso"
            >
              Sketch something silly.
            </motion.h2>
            <p className="text-base text-muted-brown max-w-sm leading-relaxed">
              Curated colors, smooth brushes, instant PNG save.
            </p>
            <div className="pt-2">
              <Link
                href="/memories#draw"
                className="group inline-flex items-center gap-2 border-b border-espresso pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-espresso"
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>Open Canvas</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 06 — COUPLE MODE VS FRIENDS MODE
 * --------------------------------------------------- */
export function ModesComparisonSection() {
  return (
    <section className="py-20 sm:py-28 border-b border-sand/60 bg-warm-ivory">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-12">
        <div className="flex flex-col gap-3">
          <Eyebrow num="06" label="Two Modes" />
          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.035em] text-espresso">
            Love or friendship.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="group flex flex-col justify-between bg-soft-nude border border-sand p-8 sm:p-12 min-h-[380px] transition-colors hover:bg-dusty-rose/30"
          >
            <div className="space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
                Couple Mode
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-espresso max-w-sm">
                Warm rituals for two partners.
              </h3>
              <p className="text-sm text-muted-brown max-w-xs leading-relaxed">
                Date wheel · Romantic decks · Countdowns · Open When letters
              </p>
            </div>
            <div className="pt-8">
              <Link
                href="/start?mode=couple"
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-warm-ivory transition group-hover:translate-x-1"
              >
                <span>Start Couple Mode</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
            className="group flex flex-col justify-between bg-soft-lavender/50 border border-sand p-8 sm:p-12 min-h-[380px] transition-colors hover:bg-soft-lavender/80"
          >
            <div className="space-y-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
                Friends Mode
              </p>
              <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-espresso max-w-sm">
                Sharp banter for best friends.
              </h3>
              <p className="text-sm text-muted-brown max-w-xs leading-relaxed">
                Board games · Playful dares · Check-ins · Shared sketches
              </p>
            </div>
            <div className="pt-8">
              <Link
                href="/for-friends"
                className="inline-flex items-center gap-2 rounded-full border border-espresso px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-espresso transition group-hover:bg-espresso group-hover:text-warm-ivory"
              >
                <span>Explore Friends Mode</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 07 — HOW IT WORKS (Progressive Drawing Timeline)
 * --------------------------------------------------- */
export function HowItWorksSection() {
  const steps = [
    { num: "01", title: "Create a room", desc: "Pick Couple or Friends Mode. No sign-up." },
    { num: "02", title: "Send the link", desc: "Strictly capped at two participants." },
    { num: "03", title: "Make it yours", desc: "Play, spin, sketch, and save memories." },
  ];

  return (
    <section className="py-20 sm:py-28 border-b border-sand/60 bg-pure-white">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-14">
        <div className="space-y-4">
          <Eyebrow num="07" label="How It Works" />
          <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-[-0.035em] text-espresso">
            Three quiet steps.
          </h2>
        </div>

        <div className="relative">
          {/* Self-drawing horizontal hairline */}
          <svg
            viewBox="0 0 1200 12"
            fill="none"
            className="hidden md:block w-full h-3 mb-8"
            aria-hidden="true"
          >
            <motion.line
              x1="0"
              y1="6"
              x2="1200"
              y2="6"
              stroke="#302823"
              strokeWidth="1.2"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            />
          </svg>

          <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
            {steps.map((s, idx) => (
              <motion.div
                key={s.num}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.55, delay: idx * 0.14 }}
                className="space-y-3 border-t md:border-t-0 border-sand pt-6 md:pt-0"
              >
                <span className="font-mono text-xs tracking-[0.18em] text-taupe">
                  {s.num}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
                  {s.title}
                </h3>
                <p className="text-sm text-muted-brown max-w-xs">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 08 — MINIMAL SWISS FAQ
 * --------------------------------------------------- */
export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const compactFaqs = FAQ_ITEMS.slice(0, 6);

  return (
    <section id="faq" className="py-20 sm:py-28 border-b border-sand/60 bg-warm-ivory">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Eyebrow num="08" label="FAQ" />
            <h2 className="font-display text-4xl font-semibold tracking-[-0.035em] text-espresso">
              Clear answers.
            </h2>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-brown hover:text-espresso border-b border-sand pb-1"
            >
              <span>Privacy Policy</span>
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </div>

          <div className="lg:col-span-8 divide-y divide-sand/80 border-t border-b border-sand/80">
            {compactFaqs.map((item, idx) => {
              const isOpen = openIdx === idx;
              return (
                <div key={item.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIdx(isOpen ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left transition-colors hover:text-muted-brown"
                  >
                    <span className="font-display text-lg sm:text-xl font-medium text-espresso">
                      {item.question}
                    </span>
                    <span className="shrink-0 text-espresso">
                      {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: "easeOut" }}
                        className="overflow-hidden"
                      >
                        <p className="pb-5 text-sm leading-relaxed text-muted-brown max-w-2xl">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 09 — FINAL CTA (Converging Floating Labels)
 * --------------------------------------------------- */
export function FinalCtaSection() {
  return (
    <section className="relative overflow-hidden py-24 sm:py-36 bg-soft-nude/55">
      {/* Subtle floating neutral pills around CTA */}
      <motion.span
        initial={{ opacity: 0, x: -40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.8 }}
        className="hidden md:inline-block absolute top-14 left-[10%] border border-sand bg-pure-white px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-muted-brown"
      >
        Games for two
      </motion.span>
      <motion.span
        initial={{ opacity: 0, x: 40 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.8 }}
        className="hidden md:inline-block absolute bottom-14 right-[10%] border border-sand bg-soft-lavender/60 px-4 py-2 text-[11px] uppercase tracking-[0.16em] text-espresso"
      >
        Private rooms
      </motion.span>

      <div className="relative mx-auto max-w-4xl px-5 text-center space-y-7">
        <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-muted-brown">
          Begin tonight
        </p>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7 }}
          className="font-display text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-[-0.04em] leading-[0.96] text-espresso"
        >
          Stay closer.
        </motion.h2>
        <p className="text-base text-muted-brown max-w-md mx-auto">
          Send a link. Open a room. Keep the moment.
        </p>
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/start"
            className="group inline-flex items-center gap-2 rounded-full bg-espresso px-8 py-4 text-sm font-medium text-warm-ivory transition hover:-translate-y-0.5 hover:bg-espresso/90"
          >
            <span>Start Together</span>
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <Link
            href="/explore"
            className="rounded-full border border-espresso/25 px-7 py-4 text-sm font-medium text-espresso transition hover:border-espresso hover:bg-pure-white/70"
          >
            Explore
          </Link>
        </div>
      </div>
    </section>
  );
}
