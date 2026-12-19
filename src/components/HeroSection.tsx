"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Compass, Heart, Sparkles, MessageCircle } from "lucide-react";
import { HeroMiniDemo } from "./HeroMiniDemo";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
      {/* Subtle atmospheric color washes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-[420px] w-[420px] rounded-full bg-blush/70 blur-[90px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-32 h-[460px] w-[460px] rounded-full bg-lavender/45 blur-[100px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* LEFT: Editorial Copy */}
          <div className="lg:col-span-6 space-y-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-border-warm bg-white/80 px-3.5 py-1.5 text-xs font-medium text-plum shadow-xs backdrop-blur-xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-coral-deep" />
              <span>Couple Mode &amp; Friends Mode · Made for two</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="font-display text-4xl font-medium tracking-[-0.025em] text-plum sm:text-5xl lg:text-[3.75rem] lg:leading-[1.06]"
            >
              Distance is just a detail.{" "}
              <span className="italic font-normal text-coral-deep">
                Together
              </span>{" "}
              is the feeling.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.16 }}
              className="max-w-xl text-base leading-relaxed text-muted sm:text-lg"
            >
              Play, laugh, create memories and spend meaningful time together — even when you&apos;re miles apart. One private digital room for your favourite person.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Link
                href="/start"
                className="group inline-flex items-center justify-center gap-2.5 rounded-full bg-plum px-7 py-3.5 text-sm font-semibold text-ivory shadow-[0_18px_35px_-16px_rgba(53,35,63,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-midnight"
              >
                <span>Create Your Private Room</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-border-warm bg-white/85 px-6 py-3.5 text-sm font-semibold text-plum transition-all duration-200 hover:border-plum/30 hover:bg-blush/40"
              >
                <Compass className="h-4 w-4 text-plum/80" />
                <span>Explore Activities</span>
              </Link>
            </motion.div>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.32 }}
              className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-muted"
            >
              <span>Free to start</span>
              <span aria-hidden="true" className="text-coral">·</span>
              <span>No installation</span>
              <span aria-hidden="true" className="text-coral">·</span>
              <span>Made for two</span>
            </motion.p>
          </div>

          {/* RIGHT: Layered Interactive Product Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="relative lg:col-span-6"
          >
            {/* Floating top-left message bubble */}
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut" }}
              className="hidden sm:flex absolute -top-6 -left-5 z-20 items-center gap-2.5 rounded-2xl border border-border-warm bg-white/95 px-3.5 py-2.5 shadow-editorial backdrop-blur-sm"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blush text-coral-deep">
                <MessageCircle className="h-4 w-4" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-plum">
                  &ldquo;Ready for our rematch?&rdquo;
                </p>
                <p className="text-[10px] text-muted">Private room · Just now</p>
              </div>
            </motion.div>

            {/* Main 6-scene animated product walkthrough */}
            <HeroMiniDemo className="relative z-10" />

            {/* Floating bottom-right keepsake pill */}
            <motion.div
              animate={{ y: [0, 6, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              className="hidden sm:flex absolute -bottom-5 -right-3 z-20 items-center gap-2.5 rounded-2xl border border-border-warm bg-white/95 px-3.5 py-2.5 shadow-editorial backdrop-blur-sm"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-lavender/45 text-plum">
                <Heart className="h-4 w-4 fill-coral/70 text-coral-deep" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-plum">
                  Couple &amp; Friends Modes
                </p>
                <p className="text-[10px] text-muted">Switch vibe anytime</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
