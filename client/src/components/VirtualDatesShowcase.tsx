"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Clock,
  Film,
  Gamepad2,
  Gift,
  Heart,
  MessageCircle,
  Sparkles,
  Utensils,
} from "lucide-react";
import { SwissDateWheel } from "./SwissDateWheel";

const DATE_IDEAS_LIST = [
  { label: "Movie Night", icon: Film },
  { label: "Play a Game", icon: Gamepad2 },
  { label: "Virtual Dinner", icon: Utensils },
  { label: "Ask Each Other", icon: MessageCircle },
  { label: "Deep Talk", icon: Heart },
  { label: "Memory Time", icon: Clock },
  { label: "Random Challenge", icon: Sparkles },
  { label: "Surprise Activity", icon: Gift },
];

/* Bespoke inline SVG illustrations (no generic emojis) */
function MovieNightArt() {
  return (
    <svg viewBox="0 0 180 96" className="w-40 h-auto transition-transform duration-500 group-hover:scale-105" aria-hidden="true">
      {/* Left home window */}
      <rect x="10" y="28" width="44" height="44" rx="8" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />
      <circle cx="32" cy="48" r="9" fill="#E9DED2" />
      <rect x="20" y="59" width="24" height="6" rx="3" fill="#D8C5B3" />
      {/* Right home window */}
      <rect x="126" y="28" width="44" height="44" rx="8" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />
      <circle cx="148" cy="48" r="9" fill="#F5D5E5" />
      <rect x="136" y="59" width="24" height="6" rx="3" fill="#E98AB8" opacity="0.6" />
      {/* Shared cinema screen in center */}
      <path d="M54 50 H66 M114 50 H126" stroke="#C91670" strokeWidth="2" strokeDasharray="3 3" />
      <rect x="64" y="22" width="52" height="48" rx="8" fill="#302823" />
      <polygon points="86,38 86,54 100,46" fill="#C91670" />
      <rect x="74" y="76" width="32" height="4" rx="2" fill="#AA9788" />
    </svg>
  );
}

function VirtualDinnerArt() {
  return (
    <svg viewBox="0 0 180 96" className="w-40 h-auto transition-transform duration-500 group-hover:scale-105" aria-hidden="true">
      {/* Glowing warm arc connecting tables */}
      <path d="M44 44 Q90 8 136 44" stroke="#C91670" strokeWidth="2" strokeDasharray="4 4" fill="none" />
      <circle cx="90" cy="26" r="4" fill="#E98AB8" />
      {/* Left table plate & candle */}
      <ellipse cx="44" cy="64" rx="28" ry="12" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />
      <ellipse cx="44" cy="64" rx="16" ry="7" fill="#E9DED2" />
      <rect x="39" y="38" width="10" height="16" rx="2" fill="#F5D5E5" />
      <path d="M44 30 C41 34, 47 34, 44 30 Z" fill="#C91670" />
      {/* Right table plate & candle */}
      <ellipse cx="136" cy="64" rx="28" ry="12" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />
      <ellipse cx="136" cy="64" rx="16" ry="7" fill="#F5D5E5" opacity="0.7" />
      <rect x="131" y="38" width="10" height="16" rx="2" fill="#E9DED2" />
      <path d="M136 30 C133 34, 139 34, 136 30 Z" fill="#C91670" />
    </svg>
  );
}

function DeepTalkArt() {
  return (
    <svg viewBox="0 0 180 96" className="w-40 h-auto transition-transform duration-500 group-hover:scale-105" aria-hidden="true">
      {/* Left bubble */}
      <rect x="18" y="18" width="76" height="44" rx="14" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />
      <path d="M36 62 L28 74 L48 62 Z" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />
      <rect x="34" y="34" width="44" height="4" rx="2" fill="#AA9788" opacity="0.6" />
      <rect x="34" y="44" width="28" height="4" rx="2" fill="#E98AB8" />
      {/* Right bubble */}
      <rect x="86" y="34" width="76" height="44" rx="14" fill="#302823" />
      <path d="M144 78 L152 90 L132 78 Z" fill="#302823" />
      <rect x="102" y="50" width="44" height="4" rx="2" fill="#F7F3ED" opacity="0.75" />
      <rect x="102" y="60" width="30" height="4" rx="2" fill="#C91670" />
      {/* Floating heart */}
      <circle cx="90" cy="24" r="9" fill="#C91670" />
      <path d="M90 27.5l-3.2-3a2 2 0 0 1 2.8-2.8l.4.4.4-.4a2 2 0 0 1 2.8 2.8l-3.2 3z" fill="#FFFFFF" />
    </svg>
  );
}

function SurpriseGiftArt() {
  return (
    <svg viewBox="0 0 180 96" className="w-40 h-auto transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-1" aria-hidden="true">
      {/* Gift body */}
      <rect x="58" y="40" width="64" height="46" rx="6" fill="#FFFDF9" stroke="#D8C5B3" strokeWidth="1.5" />
      <rect x="52" y="30" width="76" height="14" rx="4" fill="#F5D5E5" stroke="#E98AB8" strokeWidth="1.5" />
      {/* Raspberry ribbon */}
      <rect x="84" y="30" width="12" height="56" fill="#C91670" />
      {/* Bow loops */}
      <ellipse cx="78" cy="24" rx="12" ry="7" transform="rotate(-22 78 24)" fill="none" stroke="#C91670" strokeWidth="4" />
      <ellipse cx="102" cy="24" rx="12" ry="7" transform="rotate(22 102 24)" fill="none" stroke="#C91670" strokeWidth="4" />
      {/* Sparkles */}
      <path d="M36 28 L38 34 L44 36 L38 38 L36 44 L34 38 L28 36 L34 34 Z" fill="#C91670" opacity="0.7" />
      <path d="M144 22 L145.5 27 L150 28.5 L145.5 30 L144 35 L142.5 30 L138 28.5 L142.5 27 Z" fill="#E98AB8" />
    </svg>
  );
}

const DATE_CARDS = [
  {
    title: "Movie Night",
    desc: "Press play together and rate the ending.",
    href: "/virtual-date-ideas",
    bg: "from-[#FFFDF9] to-[#F5D5E5]/60",
    art: MovieNightArt,
    icon: Film,
  },
  {
    title: "Virtual Dinner",
    desc: "Same recipe, two tables, one candlelit call.",
    href: "/virtual-date-ideas",
    bg: "from-[#E9DED2]/70 to-[#F7F3ED]",
    art: VirtualDinnerArt,
    icon: Utensils,
  },
  {
    title: "Deep Talk",
    desc: "Honest dual-reveal prompts made for two.",
    href: "/virtual-dates#question-of-the-day",
    bg: "from-[#D8D0DF]/55 to-[#F7F3ED]",
    art: DeepTalkArt,
    icon: MessageCircle,
  },
  {
    title: "Surprise Activity",
    desc: "Open the canvas or let fate surprise you.",
    href: "/memories#draw",
    bg: "from-[#F5D5E5]/75 to-[#FBF2F6]",
    art: SurpriseGiftArt,
    icon: Gift,
  },
];

export function VirtualDatesShowcase() {
  return (
    <section
      id="date-wheel"
      className="py-20 sm:py-28 lg:py-32 border-b border-sand/60 bg-soft-nude/40 overflow-hidden"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-16">
        {/* Top Two-Column Editorial Stage */}
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 space-y-6"
          >
            {/* Exact Slide 02 eyebrow typography */}
            <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
              <span className="font-mono font-semibold text-[#C91670]">03</span>
              <span className="h-[1px] w-6 bg-[#C91670]/45" />
              <span>Virtual Dates</span>
            </div>

            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.035em] leading-[1.03] text-espresso">
              Let chance plan tonight.
            </h2>
            <p className="text-base text-muted-brown max-w-sm leading-relaxed">
              From cozy movie nights to unexpected adventures, find a new way to spend time together.
            </p>

            <div className="pt-5 border-t border-sand/80 grid grid-cols-2 gap-y-3 gap-x-5 text-xs font-medium text-espresso/90">
              {DATE_IDEAS_LIST.map(({ label, icon: Icon }) => (
                <span key={label} className="flex items-center gap-2.5">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F5D5E5]/80 text-[#C91670]">
                    <Icon className="h-3 w-3" />
                  </span>
                  <span>{label}</span>
                </span>
              ))}
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-6">
              <Link
                href="/virtual-dates"
                className="group inline-flex items-center gap-2 border-b-2 border-[#C91670] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition hover:text-[#C91670]"
              >
                <span>Open Date Studio</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-[#C91670] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            {/* Subtle overlapping mini date cards detail */}
            <div className="hidden sm:flex items-center gap-3 pt-4">
              <div className="relative h-12 w-20">
                <span className="absolute left-0 top-1 h-10 w-10 -rotate-12 rounded-lg border border-sand bg-pure-white shadow-xs flex items-center justify-center text-[#C91670]">
                  <Film className="h-4 w-4" />
                </span>
                <span className="absolute left-7 top-0 h-10 w-10 rotate-8 rounded-lg border border-[#E98AB8]/50 bg-[#F5D5E5] shadow-sm flex items-center justify-center text-[#C91670]">
                  <Heart className="h-4 w-4 fill-current" />
                </span>
              </div>
              <span className="text-[11px] text-muted-brown">
                Unbiased spin · Instant date plans
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: false, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 flex justify-center"
          >
            <SwissDateWheel />
          </motion.div>
        </div>

        {/* Illustrated Date Preview Cards Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {DATE_CARDS.map((card, idx) => {
            const Art = card.art;
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: false, amount: 0.15 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
              >
                <Link
                  href={card.href}
                  className={`group flex h-full flex-col justify-between overflow-hidden rounded-[26px] border border-sand bg-gradient-to-br ${card.bg} p-5 shadow-[0_14px_34px_-24px_rgba(48,40,35,0.22)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#C91670]/45 hover:shadow-[0_22px_44px_-24px_rgba(201,22,112,0.25)]`}
                >
                  <div className="flex h-28 items-center justify-center">
                    <Art />
                  </div>
                  <div className="pt-4 flex items-end justify-between gap-2">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-espresso flex items-center gap-1.5">
                        <Icon className="h-3.5 w-3.5 text-[#C91670]" />
                        {card.title}
                      </h3>
                      <p className="mt-1 text-xs text-muted-brown leading-snug">
                        {card.desc}
                      </p>
                    </div>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-espresso/15 text-espresso transition group-hover:border-[#C91670] group-hover:bg-[#C91670] group-hover:text-pure-white">
                      <ArrowUpRight className="h-3.5 w-3.5" />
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
