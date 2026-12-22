"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Plus, Minus } from "lucide-react";
import { FAQ_ITEMS } from "@/data/catalog";
import { PlayTogetherWheel } from "./PlayTogetherWheel";
import { TwoCitiesMerge } from "./TwoCitiesMerge";
import { MemoriesShowcase } from "./MemoriesShowcase";
import { VirtualDatesShowcase } from "./VirtualDatesShowcase";
import { DrawTogetherShowcase as DrawTogetherSection } from "./DrawTogetherShowcase";
import { TwoModesShowcase } from "./TwoModesShowcase";
import { HowItWorksShowcase } from "./HowItWorksShowcase";
import { PrivateByHeartShowcase } from "./PrivateByHeartShowcase";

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
 * 03 — VIRTUAL DATES (Signature Spinning Wheel + Illustrated Cards)
 * --------------------------------------------------- */
export function VirtualDatesSection() {
  return <VirtualDatesShowcase />;
}

/* ---------------------------------------------------
 * 04 — SHARED MEMORIES (Interactive Illustrated Showcase)
 * --------------------------------------------------- */
export function SharedMemoriesSection() {
  return <MemoriesShowcase />;
}

/* ---------------------------------------------------
 * 05 — DRAW TOGETHER (Interactive Shared Sketchbook)
 * --------------------------------------------------- */
export function DrawTogetherShowcase() {
  return <DrawTogetherSection />;
}

/* ---------------------------------------------------
 * 06 — COUPLE MODE VS FRIENDS MODE
 * --------------------------------------------------- */
export function ModesComparisonSection() {
  return <TwoModesShowcase />;
}

/* ---------------------------------------------------
 * 07 — HOW IT WORKS (Progressive Drawing Timeline)
 * --------------------------------------------------- */
export function HowItWorksSection() {
  return <HowItWorksShowcase />;
}

/* ---------------------------------------------------
 * 08 — PRIVACY PROMISE (Between 07 & FAQ)
 * --------------------------------------------------- */
export function PrivacyPromiseSection() {
  return <PrivateByHeartShowcase />;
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
