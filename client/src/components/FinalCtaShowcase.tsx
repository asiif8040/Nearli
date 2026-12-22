"use client";

import React from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

function ClosingConnectionVisual({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative mx-auto max-w-md mb-6">
      <svg
        viewBox="0 0 360 112"
        fill="none"
        className="w-full h-auto overflow-visible"
        aria-hidden="true"
      >
        <circle cx="180" cy="58" r="52" fill="#F5D5E5" opacity="0.42" />

        {/* Shared center private room */}
        <motion.rect
          x="136"
          y="22"
          width="88"
          height="72"
          rx="36"
          fill="#FFFFFF"
          fillOpacity="0.72"
          stroke="#C91670"
          strokeOpacity="0.38"
          strokeWidth="1.2"
          initial={reducedMotion ? false : { scale: 0.85, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, delay: 0.25 }}
          style={{ transformOrigin: "180px 58px" }}
        />

        {/* Delicate connecting pink line */}
        <motion.line
          x1="82"
          y1="58"
          x2="278"
          y2="58"
          stroke="#C91670"
          strokeWidth="1.5"
          strokeLinecap="round"
          initial={reducedMotion ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        />

        {/* Left participant */}
        <motion.g
          initial={reducedMotion ? false : { x: -20, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
        >
          <circle cx="68" cy="58" r="20" fill="#F7F3ED" stroke="#D8C5B3" strokeWidth="1.2" />
          <circle cx="68" cy="50" r="5.5" fill="#302823" opacity="0.85" />
          <path d="M58 70 C58 61, 62 57, 68 57 C74 57, 78 61, 78 70 Z" fill="#AA9788" />
        </motion.g>

        {/* Right participant */}
        <motion.g
          initial={reducedMotion ? false : { x: 20, opacity: 0 }}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6 }}
        >
          <circle cx="292" cy="58" r="20" fill="#F7F3ED" stroke="#D8C5B3" strokeWidth="1.2" />
          <circle cx="292" cy="50" r="5.5" fill="#302823" opacity="0.85" />
          <path d="M282 70 C282 61, 286 57, 292 57 C298 57, 302 61, 302 70 Z" fill="#C9B3A0" />
        </motion.g>

        {/* Center heart + subtle floating memory dot */}
        <motion.g
          initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
          whileInView={{ scale: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          style={{ transformOrigin: "180px 58px" }}
        >
          <circle cx="180" cy="58" r="12" fill="#FFFFFF" stroke="#E6C9D4" strokeWidth="1.1" />
          <path
            d="M180 63l-0.8-0.7C176.8 60 175 58.5 175 56.6c0-1.4 1.1-2.5 2.5-2.5.8 0 1.5.4 2 1l.5.6.5-.6c.5-.6 1.2-1 2-1 1.4 0 2.5 1.1 2.5 2.5 0 1.9-1.8 3.4-4.2 5.7l-.8.7z"
            fill="#C91670"
          />
        </motion.g>

        <motion.circle
          cx="154"
          cy="34"
          r="2.5"
          fill="#E98AB8"
          animate={reducedMotion ? undefined : { y: [0, -3, 0] }}
          transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.circle
          cx="206"
          cy="36"
          r="2"
          fill="#C91670"
          opacity="0.6"
          animate={reducedMotion ? undefined : { y: [0, -3, 0] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.7 }}
        />
      </svg>
    </div>
  );
}

export function FinalCtaShowcase() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <section className="relative overflow-hidden pt-20 pb-24 sm:pt-28 sm:pb-32 bg-gradient-to-b from-[#F7F3ED] via-[#EFE3D7] to-[#E6D4C7]">
      {/* Soft ambient dusty-pink radial glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] sm:h-[560px] sm:w-[560px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(245,213,229,0.55) 0%, rgba(233,138,184,0.18) 45%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-8 text-center">
        {/* Refined Editorial Annotations */}
        <div className="mx-auto mb-8 flex max-w-xl items-center justify-center gap-3 sm:gap-5 border-b border-sand/80 pb-4">
          <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
            Games for two
          </span>
          <span className="h-1 w-1 rounded-full bg-[#C91670]" />
          <span className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
            Begin tonight
          </span>
          <span className="h-1 w-1 rounded-full bg-[#C91670]" />
          <span className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
            Private rooms
          </span>
        </div>

        <ClosingConnectionVisual reducedMotion={prefersReducedMotion} />

        <div className="space-y-5">
          <motion.h2
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-5xl sm:text-6xl lg:text-[4.6rem] font-semibold tracking-[-0.04em] leading-[0.96] text-espresso"
          >
            Stay closer.
          </motion.h2>

          <p className="text-base sm:text-lg text-espresso/80 max-w-md mx-auto">
            Send a link. Open a room. Keep the moment.
          </p>

          <p className="text-xs sm:text-sm text-muted-brown">
            Someone is waiting on the other side. Let&apos;s create a room.
          </p>
        </div>

        <div className="pt-8 flex flex-wrap items-center justify-center gap-3.5">
          <Link
            href="/start"
            className="group inline-flex items-center gap-2 rounded-full bg-[#C91670] px-8 py-4 text-sm font-medium text-pure-white shadow-[0_14px_30px_-12px_rgba(201,22,112,0.65)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#A6115B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C91670] focus-visible:ring-offset-2"
          >
            <span>Start Together</span>
            <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
          <Link
            href="/explore"
            className="rounded-full border border-espresso/25 bg-pure-white/45 px-7 py-4 text-sm font-medium text-espresso transition-all duration-300 hover:border-espresso hover:bg-pure-white/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-espresso/40 focus-visible:ring-offset-2"
          >
            Explore
          </Link>
        </div>
      </div>

      {/* Subtle bottom gradient easing into deep plum footer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-b from-transparent to-[#24141D]/20"
      />
    </section>
  );
}
