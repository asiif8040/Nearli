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
import { FAQ_ITEMS } from "@/data/catalog";
import { cn } from "@/lib/utils";
import { SwissDateWheel } from "./SwissDateWheel";
import { PlayTogetherWheel } from "./PlayTogetherWheel";
import { TwoCitiesMerge } from "./TwoCitiesMerge";

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono font-semibold text-[#C91670]">{num}</span>
      <span className="h-[1px] w-6 bg-[#C91670]/45" />
      <span>{label}</span>
    </div>
  );
}

/* ---------------------------------------------------
 * 01 — TWO CITIES, ONE CONNECTION (Scroll-Driven Merge)
 * --------------------------------------------------- */
export function ConnectionStorySection() {
  return <TwoCitiesMerge />;
}

/* ---------------------------------------------------
 * 02 — PLAY TOGETHER (Scroll-Driven 3D Wheel Slider)
 * --------------------------------------------------- */
export function PopularGamesSection() {
  return <PlayTogetherWheel />;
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
                  <span className="h-1.5 w-1.5 rounded-full bg-[#C91670]" />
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
                className="group inline-flex items-center gap-2 rounded-full bg-[#C91670] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-pure-white shadow-[0_10px_24px_-12px_rgba(201,22,112,0.6)] transition hover:bg-[#A6115B]"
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
                className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-6 py-3 text-xs font-medium uppercase tracking-[0.14em] text-pure-white transition hover:bg-[#A6115B] group-hover:translate-x-1"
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
            className="group flex flex-col justify-between bg-[#E9F9FB] border border-[#29C8D6]/35 p-8 sm:p-12 min-h-[380px] transition-colors hover:bg-[#D5F4F8]"
          >
            <div className="space-y-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1A97A3]">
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
                className="inline-flex items-center gap-2 rounded-full bg-[#29C8D6] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#162224] transition hover:bg-[#1FB2BF] group-hover:translate-x-1"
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
 * 08 — PRIVACY PROMISE (Between 07 & FAQ)
 * --------------------------------------------------- */
export function PrivacyPromiseSection() {
  return (
    <section className="py-20 sm:py-28 border-b border-sand/60 bg-soft-nude/45">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-4xl text-center space-y-6"
        >
          <div className="flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
            <span className="font-mono font-semibold text-[#C91670]">08</span>
            <span className="h-[1px] w-6 bg-[#C91670]/45" />
            <span>Private by Heart</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.035em] leading-[1.08] text-espresso">
            Your calls, your photos, your words.{" "}
            <span className="text-[#C91670] font-normal italic">
              Strictly between the two of you.
            </span>
          </h2>

          <p className="mx-auto max-w-xl text-sm sm:text-base text-muted-brown leading-relaxed">
            No accounts, no recordings, no ad trackers — just a quiet little world that fades cleanly when you leave.
          </p>

          <div className="pt-2">
            <Link
              href="/how-privacy-works"
              className="group inline-flex items-center gap-2 border-b-2 border-[#C91670] pb-1 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition hover:text-[#C91670]"
            >
              <span>How privacy works</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-[#C91670] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------------------------------------------
 * 09 — MINIMAL SWISS FAQ
 * --------------------------------------------------- */
export function FaqSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const compactFaqs = FAQ_ITEMS.slice(0, 6);

  return (
    <section id="faq" className="py-20 sm:py-28 border-b border-sand/60 bg-warm-ivory">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-4">
            <Eyebrow num="09" label="FAQ" />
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
            className="group inline-flex items-center gap-2 rounded-full bg-[#C91670] px-8 py-4 text-sm font-medium text-pure-white shadow-[0_14px_30px_-14px_rgba(201,22,112,0.7)] transition hover:-translate-y-0.5 hover:bg-[#A6115B]"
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
