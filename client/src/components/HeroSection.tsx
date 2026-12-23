"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Sparkles, Video } from "lucide-react";
import { HeroMiniDemo } from "./HeroMiniDemo";
import { HeaderSeaShader } from "./HeaderSeaShader";

const HEADLINE_LINES = ["Distance fades.", "Moments stay."];

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Gentle scroll-linked parallax (GPU transforms only)
  const floatLeftY = useTransform(scrollYProgress, [0, 1], [0, -34]);
  const floatRightY = useTransform(scrollYProgress, [0, 1], [0, 28]);
  const mediaScale = useTransform(scrollYProgress, [0, 1], [1, 1.03]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-hidden bg-warm-ivory pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28 border-b border-sand/60"
    >
      {/* Live WebGL Sea & Sky shader behind the hero */}
      <HeaderSeaShader />

      {/* Subtle Swiss 12-column hairline guide */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] mx-auto max-w-[1400px] bg-swiss-grid opacity-35"
      />

      {/* Soft atmospheric neutral wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] -top-32 right-0 h-[480px] w-[480px] rounded-full bg-soft-lavender/25 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute z-[1] bottom-0 -left-24 h-[360px] w-[360px] rounded-full bg-dusty-rose/20 blur-[110px]"
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-end gap-12 lg:grid-cols-12 lg:gap-8">
          {/* LEFT: Monumental Swiss Headline (7 cols) */}
          <div className="lg:col-span-6 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown"
            >
              <span className="h-[1.5px] w-8 bg-[#C91670]" />
              <span>Couple &amp; Friends · Made for two</span>
            </motion.div>

            <h1 className="font-display text-[3.2rem] sm:text-[4.5rem] lg:text-[5.25rem] xl:text-[5.75rem] font-semibold leading-[0.95] tracking-[-0.04em] text-espresso">
              {HEADLINE_LINES.map((line, i) => (
                <span key={line} className="block overflow-hidden">
                  <motion.span
                    initial={{ y: "105%" }}
                    animate={{ y: 0 }}
                    transition={{
                      duration: 0.72,
                      delay: 0.1 + i * 0.12,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={i === 1 ? "block text-muted-brown font-normal italic" : "block"}
                  >
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="max-w-md text-base sm:text-lg font-medium leading-relaxed text-espresso/90"
              style={{ textShadow: "0 1px 16px rgba(247,243,237,0.55)" }}
            >
              Your own little world to play, connect and create memories together.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.4 }}
              className="flex flex-wrap items-center gap-3.5"
            >
              <Link
                href="/start"
                className="group inline-flex items-center gap-2.5 rounded-full bg-[#C91670] px-7 py-3.5 text-sm font-semibold text-pure-white shadow-[0_14px_30px_-12px_rgba(201,22,112,0.75)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#A6115B]"
              >
                <span>Start Together</span>
                <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full border-2 border-espresso bg-warm-ivory/92 px-6 py-3.5 text-sm font-semibold text-espresso shadow-[0_12px_28px_-14px_rgba(48,40,35,0.45)] backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-espresso hover:text-warm-ivory"
              >
                <span>Explore Experiences</span>
              </Link>
            </motion.div>

            {/* Minimal index metadata row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.55, duration: 0.5 }}
              className="pt-4 border-t border-espresso/20 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-espresso/85"
              style={{ textShadow: "0 1px 12px rgba(247,243,237,0.6)" }}
            >
              <span>01 · Free to start</span>
              <span>02 · Zero install</span>
              <span>03 · Private room</span>
            </motion.div>
          </div>

          {/* RIGHT: Asymmetrical Layered Visual Composition (6 cols) */}
          <div className="relative lg:col-span-6">
            {/* Self-drawing decorative connection line behind showcase */}
            <svg
              viewBox="0 0 500 120"
              fill="none"
              aria-hidden="true"
              className="hidden sm:block pointer-events-none absolute -top-12 -left-16 w-[120%] h-24 opacity-50"
            >
              <motion.path
                d="M 10 90 C 140 10, 340 10, 480 78"
                stroke="#AA9788"
                strokeWidth="1.2"
                strokeDasharray="4 6"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.4, delay: 0.35, ease: "easeInOut" }}
              />
              <motion.circle
                cx="10"
                cy="90"
                r="4"
                fill="#C91670"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.35 }}
              />
              <motion.circle
                cx="480"
                cy="78"
                r="4"
                fill="#29C8D6"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1.6 }}
              />
            </svg>

            {/* Floating micro-pill: Video Call */}
            <motion.div
              style={{ y: floatLeftY }}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.45 }}
              whileHover={{ y: -4 }}
              className="hidden sm:flex absolute -top-5 left-4 z-20 items-center gap-2.5 rounded-2xl border border-white/90 bg-white/95 px-3.5 py-2 backdrop-blur-md shadow-[0_12px_28px_-8px_rgba(48,40,35,0.14)] ring-1 ring-espresso/[0.06]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C91670]/10 text-[#C91670]">
                <Video className="h-3.5 w-3.5" />
              </span>
              <div className="leading-tight">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-espresso">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Room active
                </p>
                <p className="text-[10px] text-muted-brown">2 of 2 connected</p>
              </div>
            </motion.div>

            {/* Main Hero Video / Animated Product Demo */}
            <motion.div
              style={{ scale: mediaScale }}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10"
            >
              <HeroMiniDemo
                videoSrc={process.env.NEXT_PUBLIC_HERO_VIDEO_URL || undefined}
              />
            </motion.div>

            {/* Floating bottom-right keepsake tag */}
            <motion.div
              style={{ y: floatRightY }}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.65, delay: 0.6 }}
              whileHover={{ y: -4 }}
              className="hidden sm:flex absolute -bottom-5 right-4 z-20 items-center gap-2.5 rounded-2xl border border-white/90 bg-white/95 px-4 py-2.5 backdrop-blur-md shadow-[0_12px_28px_-8px_rgba(48,40,35,0.14)] ring-1 ring-espresso/[0.06]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C91670]/10 text-[#C91670]">
                <Sparkles className="h-3.5 w-3.5" />
              </span>
              <div className="leading-tight">
                <p className="text-[11px] font-semibold text-espresso">8 games · Date wheel</p>
                <p className="text-[10px] text-muted-brown">Photobooth &amp; canvas</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
