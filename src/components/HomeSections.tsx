"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronDown,
  Clock,
  Globe,
  Heart,
  Lock,
  ShieldCheck,
  Sparkles,
  Users,
  Smartphone,
  Link2,
  Camera,
  Palette,
  BookOpen,
  Mail,
  CalendarHeart,
  MapPin,
  Home as HomeIcon,
  Gamepad2,
  MessageSquareHeart,
  Music,
  Film,
  Compass,
  Check,
} from "lucide-react";
import {
  EXPLORE_CATEGORIES,
  GAMES_CATALOG,
  FAQ_ITEMS,
} from "@/data/catalog";
import { cn, formatTimeInZone, getDayPeriodInZone } from "@/lib/utils";

const CITY_PRESETS = [
  {
    id: "mumbai-london",
    label: "Mumbai ↔ London",
    cityA: { name: "Mumbai", country: "India", tz: "Asia/Kolkata" },
    cityB: { name: "London", country: "UK", tz: "Europe/London" },
  },
  {
    id: "nyc-tokyo",
    label: "New York ↔ Tokyo",
    cityA: { name: "New York", country: "USA", tz: "America/New_York" },
    cityB: { name: "Tokyo", country: "Japan", tz: "Asia/Tokyo" },
  },
  {
    id: "sf-berlin",
    label: "San Francisco ↔ Berlin",
    cityA: { name: "San Francisco", country: "USA", tz: "America/Los_Angeles" },
    cityB: { name: "Berlin", country: "Germany", tz: "Europe/Berlin" },
  },
];

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.52, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* SECTION 2: Interactive Connection Story */
export function ConnectionStorySection() {
  const [presetId, setPresetId] = useState(CITY_PRESETS[0].id);
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const interval = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(interval);
  }, []);

  const preset = CITY_PRESETS.find((p) => p.id === presetId) ?? CITY_PRESETS[0];

  return (
    <section className="py-16 sm:py-24 border-t border-border-warm/70 bg-white/55">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
            Across any time zone
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.02em] text-plum">
            Two cities. One shared experience.
          </h2>
          <p className="text-sm sm:text-base text-muted leading-relaxed">
            Pick an example pair to see how NEARLI brings two different clocks into one calm, shared room. Times are computed live from your device clock using standard IANA time zones.
          </p>
        </Reveal>

        <div className="mt-7 flex flex-wrap justify-center gap-2">
          {CITY_PRESETS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPresetId(item.id)}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-semibold transition-all border",
                presetId === item.id
                  ? "bg-plum text-ivory border-plum shadow-sm"
                  : "bg-white text-muted border-border-warm hover:border-plum/30 hover:text-plum"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <Reveal delay={0.08} className="mt-10">
          <div className="relative rounded-[32px] border border-border-warm bg-ivory p-6 sm:p-10 shadow-editorial overflow-hidden bg-warm-dots">
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-11">
              {/* City A */}
              <div className="md:col-span-4 rounded-2xl border border-border-warm bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blush px-2.5 py-1 text-[11px] font-semibold text-plum">
                    <span className="h-2 w-2 rounded-full bg-coral-deep" />
                    {preset.cityA.country}
                  </span>
                  <Clock className="h-4 w-4 text-muted" />
                </div>
                <p className="mt-4 font-display text-2xl font-medium text-plum">
                  {preset.cityA.name}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-coral-deep tabular-nums">
                  {now ? formatTimeInZone(preset.cityA.tz, now) : "—"}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {now ? getDayPeriodInZone(preset.cityA.tz, now) : "Calculating local time"}
                </p>
              </div>

              {/* Animated Connection Bridge */}
              <div className="md:col-span-3 flex flex-col items-center justify-center py-2">
                <div className="relative w-full max-w-[200px] flex items-center justify-center">
                  <svg
                    viewBox="0 0 200 60"
                    fill="none"
                    className="w-full h-14 overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 10 42 C 60 2, 140 2, 190 42"
                      stroke="#E06E64"
                      strokeWidth="2.2"
                      strokeDasharray="6 6"
                      className="animate-dash-flow"
                    />
                    <circle cx="10" cy="42" r="5" fill="#F28B82" />
                    <circle cx="190" cy="42" r="5" fill="#9F87DF" />
                  </svg>
                  <span className="absolute -top-1 inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-white px-3 py-1 text-[11px] font-semibold text-plum shadow-sm">
                    <Sparkles className="h-3 w-3 text-coral-deep" />
                    Shared Room
                  </span>
                </div>
                <p className="mt-1 text-center text-[11px] font-medium text-muted">
                  One private link bridges both screens
                </p>
              </div>

              {/* City B */}
              <div className="md:col-span-4 rounded-2xl border border-border-warm bg-white p-5 sm:p-6 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender/45 px-2.5 py-1 text-[11px] font-semibold text-plum">
                    <span className="h-2 w-2 rounded-full bg-lavender-deep" />
                    {preset.cityB.country}
                  </span>
                  <Globe className="h-4 w-4 text-muted" />
                </div>
                <p className="mt-4 font-display text-2xl font-medium text-plum">
                  {preset.cityB.name}
                </p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-plum tabular-nums">
                  {now ? formatTimeInZone(preset.cityB.tz, now) : "—"}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {now ? getDayPeriodInZone(preset.cityB.tz, now) : "Calculating local time"}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* SECTION 3: Explore What You Can Do */
export function ExploreCategoriesSection() {
  const icons = [Gamepad2, MessageSquareHeart, Camera, CalendarHeart, Users];

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
              Explore NEARLI
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-plum">
              Everything you need for meaningful time together.
            </h2>
          </div>
          <Link
            href="/explore"
            className="group inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-plum hover:text-coral-deep transition-colors"
          >
            <span>Browse all activities</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {EXPLORE_CATEGORIES.map((cat, idx) => {
            const Icon = icons[idx] ?? Compass;
            return (
              <Reveal key={cat.id} delay={idx * 0.05}>
                <Link
                  href={cat.href}
                  className={cn(
                    "group flex h-full flex-col justify-between rounded-[24px] border border-border-warm bg-gradient-to-br p-5 transition-all duration-300 hover:-translate-y-1 hover:border-plum/25 hover:shadow-editorial",
                    cat.accent
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/90 text-plum shadow-xs transition-transform duration-300 group-hover:scale-105 group-hover:bg-plum group-hover:text-ivory">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="text-[11px] font-semibold text-plum/65">
                        {cat.tag}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-xl font-medium text-plum">
                      {cat.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted">
                      {cat.description}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-plum/10 pt-3">
                    <span className="text-[11px] font-medium text-plum/75">
                      {cat.countLabel}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5 text-plum transition-transform duration-200 group-hover:translate-x-1" />
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* SECTION 4: Popular Games */
export function PopularGamesSection() {
  const accentMap = {
    coral: "from-coral/25 to-blush/50",
    lavender: "from-lavender/40 to-ivory",
    plum: "from-plum/12 to-lavender/20",
    blush: "from-blush to-ivory-deep",
    midnight: "from-midnight/12 to-lavender/25",
  };

  return (
    <section id="games" className="py-16 sm:py-24 bg-white/60 border-y border-border-warm/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
              Popular games
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-plum">
              Playful duels &amp; cozy classics built for two.
            </h2>
            <p className="text-sm sm:text-base text-muted">
              8 games are live and playable right now in your browser. Two upcoming titles are previewed as part of our next expansion.
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-border-warm bg-white px-5 py-2.5 text-sm font-semibold text-plum transition hover:border-plum/30 hover:bg-blush/40"
          >
            <span>Filter all games</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {GAMES_CATALOG.map((game, idx) => (
            <Reveal key={game.slug} delay={Math.min(idx * 0.04, 0.25)}>
              <div className="group flex h-full flex-col overflow-hidden rounded-[24px] border border-border-warm bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial">
                <div
                  className={cn(
                    "relative flex h-32 items-center justify-center bg-gradient-to-br overflow-hidden",
                    accentMap[game.accent]
                  )}
                >
                  <span className="text-4xl transition-transform duration-300 group-hover:scale-110">
                    {game.emoji}
                  </span>
                  <span className="absolute top-3 left-3 rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold text-plum shadow-xs">
                    {game.category}
                  </span>
                  {!game.playable && (
                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-midnight/80 px-2.5 py-0.5 text-[10px] font-semibold text-ivory">
                      Coming soon
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <h3 className="font-display text-lg font-medium text-plum">
                    {game.title}
                  </h3>
                  <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">
                    {game.shortDescription}
                  </p>
                  <div className="mt-4 flex items-center justify-between text-[11px] font-medium text-muted">
                    <span>{game.players}</span>
                    <span>{game.duration}</span>
                  </div>
                  <div className="mt-3 pt-3 border-t border-border-warm/80">
                    {game.playable ? (
                      <Link
                        href={`/games/${game.slug}`}
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-plum py-2 text-xs font-semibold text-ivory transition hover:bg-midnight"
                      >
                        <span>Play Now</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : (
                      <Link
                        href="/explore"
                        className="inline-flex w-full items-center justify-center rounded-full border border-border-warm bg-ivory py-2 text-xs font-semibold text-muted transition hover:text-plum"
                      >
                        Preview Roadmap
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* SECTION 5: Virtual Date Experiences */
export function VirtualDatesSection() {
  const experiences = [
    { icon: Sparkles, title: "Spin the Date Wheel", desc: "Cozy, playful, or deep date ideas with one spin.", href: "/virtual-dates#date-wheel" },
    { icon: MessageSquareHeart, title: "Truth or Dare", desc: "Video-call friendly prompts with tone selectors.", href: "/games/truth-or-dare" },
    { icon: Heart, title: "Would You Rather", desc: "Compare instincts and laugh at surprises.", href: "/games/would-you-rather" },
    { icon: BookOpen, title: "Romantic Questions", desc: "Dual-reveal Question of the Day prompts.", href: "/virtual-dates#question-of-the-day" },
    { icon: Film, title: "Movie Night Planner", desc: "Pick a vibe, snacks, and post-film rating ritual.", href: "/virtual-date-ideas" },
    { icon: Music, title: "Shared Playlist Ideas", desc: "Trade 5 songs that feel like the other person.", href: "/virtual-dates" },
  ];

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-plum text-ivory p-7 sm:p-12 lg:p-14 shadow-float">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-coral/20 blur-[80px]"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 -bottom-24 h-80 w-80 rounded-full bg-lavender/20 blur-[80px]"
          />

          <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
            <Reveal className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral">
                Virtual Date Experiences
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.6rem] leading-[1.1] font-medium text-ivory">
                Make an ordinary night feel special.
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-ivory/75">
                Instead of spending twenty minutes asking &ldquo;what should we do tonight?&rdquo;, step into a curated date experience designed to spark warmth and curiosity.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <Link
                  href="/virtual-dates"
                  className="inline-flex items-center gap-2 rounded-full bg-coral px-6 py-3 text-sm font-semibold text-midnight transition hover:bg-ivory"
                >
                  <span>Spin the Date Wheel</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/virtual-date-ideas"
                  className="inline-flex items-center gap-2 rounded-full border border-ivory/25 px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-ivory/10"
                >
                  <span>Read Date Guide</span>
                </Link>
              </div>
            </Reveal>

            <div className="lg:col-span-7 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {experiences.map((exp, i) => {
                const Icon = exp.icon;
                return (
                  <Reveal key={exp.title} delay={i * 0.04}>
                    <Link
                      href={exp.href}
                      className="group flex h-full items-start gap-3.5 rounded-2xl border border-ivory/12 bg-ivory/8 p-4 backdrop-blur-xs transition hover:border-coral/45 hover:bg-ivory/12"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ivory/12 text-coral transition group-hover:bg-coral group-hover:text-midnight">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="font-sans text-sm font-semibold text-ivory">
                          {exp.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-ivory/68">
                          {exp.desc}
                        </p>
                      </div>
                    </Link>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* SECTION 6: Shared Memories */
export function SharedMemoriesSection() {
  const tools = [
    {
      icon: Camera,
      title: "Shared Photobooth",
      desc: "Browser camera with warm filters, editorial frames, 3-second countdown, and instant download.",
      href: "/memories#photobooth",
      status: "Interactive",
    },
    {
      icon: Palette,
      title: "Draw Together",
      desc: "Expressive sketch canvas with brush sizes, curated colors, eraser, and PNG export.",
      href: "/memories#draw",
      status: "Interactive",
    },
    {
      icon: BookOpen,
      title: "Digital Scrapbook",
      desc: "Save favorite quotes, captions, and snapshots into a keepsake board on your device.",
      href: "/memories#scrapbook",
      status: "Interactive",
    },
    {
      icon: CalendarHeart,
      title: "Meeting Countdown",
      desc: "Set your next reunion date and watch the days, hours, and minutes count down.",
      href: "/memories#countdown",
      status: "Interactive",
    },
    {
      icon: Mail,
      title: "Open When Letters",
      desc: "Write heartfelt notes sealed behind a future date or personal milestone.",
      href: "/memories#letters",
      status: "Interactive",
    },
    {
      icon: MapPin,
      title: "Shared Map & Dream Home",
      desc: "Pin meaningful cities and sketch your future space together — coming in our next chapter.",
      href: "/memories",
      status: "Preview",
    },
  ];

  return (
    <section className="py-16 sm:py-24 bg-blush-soft/75 border-y border-border-warm/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
              Shared Memories
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-plum">
              Keep the moments that feel like yours.
            </h2>
          </div>
          <Link
            href="/memories"
            className="inline-flex w-fit items-center gap-2 rounded-full bg-plum px-5 py-2.5 text-sm font-semibold text-ivory transition hover:bg-midnight"
          >
            <span>Open Memories Studio</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool, i) => {
            const Icon = tool.icon;
            return (
              <Reveal key={tool.title} delay={i * 0.05}>
                <Link
                  href={tool.href}
                  className="group flex h-full flex-col rounded-[24px] border border-border-warm bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-editorial"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blush/80 text-plum transition-colors group-hover:bg-plum group-hover:text-ivory">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-ivory-deep px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">
                      {tool.status}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-xl font-medium text-plum">
                    {tool.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">
                    {tool.desc}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-plum group-hover:text-coral-deep">
                    <span>Open tool</span>
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* SECTION 7: How NEARLI Works */
export function HowItWorksSection() {
  const steps = [
    {
      num: "01",
      title: "Create your room",
      body: "Pick Couple Mode or Friends Mode and create a private two-person space with zero account friction.",
      icon: HomeIcon,
    },
    {
      num: "02",
      title: "Invite your favourite person",
      body: "Send your secure random invitation link through WhatsApp, iMessage, or wherever you already talk.",
      icon: Link2,
    },
    {
      num: "03",
      title: "Choose an activity and enjoy",
      body: "Play games, spin the date wheel, sketch on canvas, or save a keepsake snapshot together.",
      icon: Sparkles,
    },
  ];

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
            Simple by design
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-plum">
            How NEARLI works
          </h2>
        </Reveal>

        <div className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Desktop connecting line */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-11 left-[16%] right-[16%] border-t-2 border-dashed border-coral/35"
          />

          {steps.map((step, idx) => {
            const Icon = step.icon;
            return (
              <Reveal key={step.num} delay={idx * 0.08} className="relative">
                <div className="flex h-full flex-col items-center text-center rounded-[28px] border border-border-warm bg-white p-7 shadow-xs">
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl bg-plum text-ivory shadow-md">
                    <Icon className="h-6 w-6 text-coral" />
                  </div>
                  <span className="mt-4 font-mono text-xs font-semibold tracking-[0.18em] text-coral-deep">
                    {step.num}
                  </span>
                  <h3 className="mt-2 font-display text-xl font-medium text-plum">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {step.body}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* SECTION 8: Couple Mode vs Friends Mode */
export function ModesComparisonSection() {
  return (
    <section className="py-16 sm:py-24 bg-white/60 border-y border-border-warm/70">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center max-w-2xl mx-auto space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
            Two distinct experiences
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-plum">
            Built for love. Just as great for friendship.
          </h2>
        </Reveal>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Couple Mode */}
          <Reveal>
            <div className="flex h-full flex-col justify-between rounded-[32px] border border-coral/25 bg-gradient-to-br from-blush/80 via-white to-ivory p-7 sm:p-9 shadow-editorial">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-coral/20 px-3 py-1 text-xs font-semibold text-plum">
                  <Heart className="h-3.5 w-3.5 text-coral-deep" />
                  Couple Mode
                </span>
                <h3 className="mt-4 font-display text-2xl sm:text-3xl font-medium text-plum">
                  Warm rituals for partners across any distance.
                </h3>
                <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    "Romantic question decks",
                    "Spin the Date Wheel",
                    "Shared memories scrapbook",
                    "Couple challenges & dares",
                    "Live meeting countdown",
                    "Open When love letters",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-plum/85">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-coral/25 text-coral-deep">
                        <Check className="h-3 w-3" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/start?mode=couple"
                  className="inline-flex items-center gap-2 rounded-full bg-plum px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-midnight"
                >
                  <span>Start Couple Mode</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Friends Mode */}
          <Reveal delay={0.08}>
            <div className="flex h-full flex-col justify-between rounded-[32px] border border-lavender/50 bg-gradient-to-br from-lavender/35 via-white to-ivory p-7 sm:p-9 shadow-editorial">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-lavender/45 px-3 py-1 text-xs font-semibold text-plum">
                  <Users className="h-3.5 w-3.5 text-plum" />
                  Friends Mode
                </span>
                <h3 className="mt-4 font-display text-2xl sm:text-3xl font-medium text-plum">
                  Playful hangouts for best friends in different cities.
                </h3>
                <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
                    "Competitive mini-games",
                    "Funny dares & challenges",
                    "Friendship question decks",
                    "Shared drawing battles",
                    "Daily check-in prompts",
                    "Low-pressure hangout rooms",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2.5 text-sm text-plum/85">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lavender/55 text-plum">
                        <Check className="h-3 w-3" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-8">
                <Link
                  href="/for-friends"
                  className="inline-flex items-center gap-2 rounded-full bg-midnight px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-plum"
                >
                  <span>Explore Friends Mode</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* SECTION 9 & 10: Why NEARLI + Privacy & Trust */
export function WhyAndTrustSection() {
  const pillars = [
    { icon: Globe, title: "No distance limit", body: "Built for pairs down the street or across oceans." },
    { icon: Sparkles, title: "Meaningful activities", body: "Games, creative tools, and questions designed to spark real laughter." },
    { icon: Lock, title: "Private two-seat rooms", body: "Random invite tokens and strict server-side two-participant caps." },
    { icon: Users, title: "Designed for two", body: "No public lobbies, no follower feeds, no strangers dropping in." },
    { icon: Smartphone, title: "Mobile-first feel", body: "Smooth touch controls designed to run comfortably alongside video calls." },
    { icon: Link2, title: "Effortless invites", body: "Share one link and enter the same space immediately." },
  ];

  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        <div>
          <Reveal className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
              Why NEARLI
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-plum">
              A calmer alternative to crowded gaming portals.
            </h2>
          </Reveal>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((p, idx) => {
              const Icon = p.icon;
              return (
                <Reveal key={p.title} delay={idx * 0.04}>
                  <div className="h-full rounded-2xl border border-border-warm bg-white p-6">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ivory-deep text-plum">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-medium text-plum">
                      {p.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-muted leading-relaxed">
                      {p.body}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Section 10: Transparent Privacy & Trust */}
        <Reveal>
          <div className="rounded-[28px] border border-border-warm bg-ivory-deep/75 p-7 sm:p-10">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-plum">
                  <ShieldCheck className="h-4 w-4 text-coral-deep" />
                  <span>Privacy &amp; transparency</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-medium text-plum">
                  Honest about how your rooms and photos are handled.
                </h2>
                <p className="text-sm leading-relaxed text-muted">
                  Private rooms use cryptographically random invitation tokens and enforce a strict two-participant limit at the API level — any third visitor is rejected. Camera access for the Photobooth is requested only when you tap to start, and snapshots remain on your device unless you download them.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 shrink-0 sm:flex-row lg:flex-col">
                <Link
                  href="/privacy"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-border-warm bg-white px-5 py-2.5 text-xs font-semibold text-plum transition hover:border-plum/30"
                >
                  Read Privacy Policy
                </Link>
                <span className="text-[11px] text-center lg:text-left text-muted max-w-[220px]">
                  Note: Local preview uses browser storage &amp; ephemeral rooms. Connect Supabase for persistent cloud rooms.
                </span>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* SECTION 11: Accessible FAQ Accordion */
export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-24 bg-white/60 border-t border-border-warm/70">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Reveal className="text-center space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-coral-deep">
            Questions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.02em] text-plum">
            Frequently asked questions
          </h2>
        </Reveal>

        <div className="mt-10 divide-y divide-border-warm rounded-[24px] border border-border-warm bg-white overflow-hidden shadow-xs">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div key={item.question}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-ivory/70"
                >
                  <span className="font-sans text-sm sm:text-base font-semibold text-plum">
                    {item.question}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 shrink-0 text-muted transition-transform duration-200",
                      isOpen && "rotate-180 text-plum"
                    )}
                  />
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
                      <p className="px-6 pb-5 text-sm leading-relaxed text-muted">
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
    </section>
  );
}

/* SECTION 12: Final CTA */
export function FinalCtaSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[36px] border border-border-warm bg-gradient-to-br from-blush via-ivory to-lavender/45 px-6 py-14 sm:px-12 sm:py-20 text-center shadow-editorial">
            <Sparkles className="mx-auto h-6 w-6 text-coral-deep" />
            <h2 className="mt-4 font-display text-3xl sm:text-5xl font-medium tracking-[-0.025em] text-plum">
              Someone is waiting on the other side.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm sm:text-base text-muted leading-relaxed">
              Send them a room. Make tonight a little more special.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/start"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-plum px-8 py-4 text-sm font-semibold text-ivory shadow-[0_18px_35px_-16px_rgba(53,35,63,0.7)] transition hover:-translate-y-0.5 hover:bg-midnight"
              >
                <span>Start Together</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center justify-center rounded-full border border-plum/15 bg-white/80 px-6 py-4 text-sm font-semibold text-plum transition hover:bg-white"
              >
                Browse Activities
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
