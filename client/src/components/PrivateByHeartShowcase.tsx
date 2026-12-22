"use client";

import React, { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export function PrivateByHeartShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 82%", "end 62%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 26,
    mass: 0.4,
  });

  // Reversible scroll choreography
  const leftPersonX = useTransform(smooth, [0.05, 0.58], [-44, 0]);
  const rightPersonX = useTransform(smooth, [0.05, 0.58], [44, 0]);
  const peopleOpacity = useTransform(smooth, [0.02, 0.3], [0.25, 1]);

  const lineScaleX = useTransform(smooth, [0.18, 0.62], [0, 1]);
  const particleX = useTransform(smooth, [0.22, 0.68], [-58, 58]);
  const particleOpacity = useTransform(smooth, [0.2, 0.35, 0.65, 0.78], [0, 1, 1, 0]);

  const boundaryScale = useTransform(smooth, [0.35, 0.82], [0.82, 1]);
  const boundaryOpacity = useTransform(smooth, [0.32, 0.75], [0.18, 1]);

  const floatingOpacity = useTransform(smooth, [0.48, 0.84], [0, 1]);
  const floatingY = useTransform(smooth, [0.48, 0.84], [14, 0]);

  return (
    <section
      ref={sectionRef}
      className="relative py-20 sm:py-28 border-b border-sand/60 bg-gradient-to-b from-[#F3EBE2] via-[#EFE4D8] to-[#F7F3ED] overflow-hidden"
    >
      {/* Subtle warm ambient radial behind composition */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] sm:h-[540px] sm:w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-55"
        style={{
          background:
            "radial-gradient(circle, rgba(245,213,229,0.5) 0%, rgba(233,222,210,0.3) 45%, transparent 72%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-10 sm:space-y-12">
        {/* Eyebrow + Headline */}
        <div className="mx-auto max-w-4xl text-center space-y-5">
          <div className="flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
            <span className="font-mono font-semibold text-[#C91670]">08</span>
            <span className="h-[1px] w-6 bg-[#C91670]/45" />
            <span>Private by Heart</span>
          </div>

          <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.35rem] font-semibold tracking-[-0.035em] leading-[1.08] text-espresso">
            Your calls, your photos, your words.{" "}
            <span className="text-[#C91670] font-normal italic">
              Strictly between the two of you.
            </span>
          </h2>

          <p className="mx-auto max-w-xl text-sm sm:text-base text-muted-brown leading-relaxed">
            No accounts, no recordings, no ad trackers — just a quiet little world that fades cleanly when you leave.
          </p>
        </div>

        {/* Central Scroll-Driven Private World Illustration */}
        <div className="relative mx-auto max-w-xl">
          <svg
            viewBox="0 0 460 230"
            fill="none"
            className="w-full h-auto overflow-visible"
            aria-hidden="true"
          >
            {/* Outer subtle protective boundary */}
            <motion.g
              style={{
                scale: prefersReducedMotion ? 1 : boundaryScale,
                opacity: prefersReducedMotion ? 1 : boundaryOpacity,
                transformOrigin: "230px 115px",
              }}
            >
              <rect
                x="58"
                y="24"
                width="344"
                height="182"
                rx="91"
                fill="#FFFFFF"
                fillOpacity="0.46"
                stroke="#D8C5B3"
                strokeWidth="1.2"
              />
              <rect
                x="70"
                y="34"
                width="320"
                height="162"
                rx="81"
                stroke="#C91670"
                strokeOpacity="0.28"
                strokeWidth="1"
                strokeDasharray="4 5"
              />
            </motion.g>

            {/* Floating shared artifacts: Photo card, Message bubble, Call pulse */}
            <motion.g
              style={{
                opacity: prefersReducedMotion ? 1 : floatingOpacity,
                y: prefersReducedMotion ? 0 : floatingY,
              }}
            >
              {/* Miniature Photo Card (top-left inside boundary) */}
              <motion.g
                animate={prefersReducedMotion ? undefined : { y: [0, -3, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              >
                <rect
                  x="130"
                  y="46"
                  width="36"
                  height="42"
                  rx="5"
                  fill="#FFFFFF"
                  stroke="#D8C5B3"
                  strokeWidth="1.1"
                />
                <rect x="134" y="50" width="28" height="24" rx="2.5" fill="#F5D5E5" opacity="0.7" />
                <path
                  d="M148 66.5l-0.6-0.5C144.8 63.7 143 62 143 60c0-1.4 1.1-2.5 2.5-2.5.8 0 1.6.4 2.1 1l.4.6.4-.6c.5-.6 1.3-1 2.1-1 1.4 0 2.5 1.1 2.5 2.5 0 2-1.8 3.7-4.4 6l-.6.5z"
                  fill="#C91670"
                />
              </motion.g>

              {/* Miniature Call Waveform Pill (top-center) */}
              <motion.g
                animate={prefersReducedMotion ? undefined : { y: [0, -2.5, 0] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
              >
                <rect
                  x="202"
                  y="42"
                  width="56"
                  height="22"
                  rx="11"
                  fill="#FFFFFF"
                  stroke="#E6C9D4"
                  strokeWidth="1.1"
                />
                <circle cx="214" cy="53" r="3" fill="#C91670" />
                <line x1="223" y1="50" x2="223" y2="56" stroke="#AA9788" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="229" y1="47" x2="229" y2="59" stroke="#C91670" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="235" y1="49" x2="235" y2="57" stroke="#AA9788" strokeWidth="1.6" strokeLinecap="round" />
                <line x1="241" y1="51" x2="241" y2="55" stroke="#AA9788" strokeWidth="1.6" strokeLinecap="round" />
              </motion.g>

              {/* Miniature Note / Message Bubble (top-right inside boundary) */}
              <motion.g
                animate={prefersReducedMotion ? undefined : { y: [0, -3.5, 0] }}
                transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
              >
                <rect
                  x="292"
                  y="48"
                  width="42"
                  height="28"
                  rx="8"
                  fill="#FFFFFF"
                  stroke="#D8C5B3"
                  strokeWidth="1.1"
                />
                <rect x="299" y="57" width="24" height="3.5" rx="1.75" fill="#E9DED2" />
                <rect x="299" y="64" width="16" height="3.5" rx="1.75" fill="#F5D5E5" />
              </motion.g>
            </motion.g>

            {/* Connecting pink hairline between participants */}
            <motion.line
              x1="168"
              y1="130"
              x2="292"
              y2="130"
              stroke="#C91670"
              strokeWidth="1.6"
              strokeLinecap="round"
              style={{
                scaleX: prefersReducedMotion ? 1 : lineScaleX,
                transformOrigin: "230px 130px",
              }}
            />

            {/* Travelling pink particle */}
            {!prefersReducedMotion && (
              <motion.circle
                cx="230"
                cy="130"
                r="3.2"
                fill="#C91670"
                style={{
                  x: particleX,
                  opacity: particleOpacity,
                }}
              />
            )}

            {/* Left Participant */}
            <motion.g
              style={{
                x: prefersReducedMotion ? 0 : leftPersonX,
                opacity: prefersReducedMotion ? 1 : peopleOpacity,
              }}
            >
              <circle
                cx="148"
                cy="130"
                r="30"
                fill="#F7F3ED"
                stroke="#D8C5B3"
                strokeWidth="1.2"
              />
              <circle cx="148" cy="118" r="8.5" fill="#302823" opacity="0.88" />
              <path
                d="M133 148 C133 135, 139 129, 148 129 C157 129, 163 135, 163 148 Z"
                fill="#AA9788"
              />
            </motion.g>

            {/* Right Participant */}
            <motion.g
              style={{
                x: prefersReducedMotion ? 0 : rightPersonX,
                opacity: prefersReducedMotion ? 1 : peopleOpacity,
              }}
            >
              <circle
                cx="312"
                cy="130"
                r="30"
                fill="#F7F3ED"
                stroke="#D8C5B3"
                strokeWidth="1.2"
              />
              <circle cx="312" cy="118" r="8.5" fill="#302823" opacity="0.88" />
              <path
                d="M297 148 C297 135, 303 129, 312 129 C321 129, 327 135, 327 148 Z"
                fill="#C9B3A0"
              />
            </motion.g>

            {/* Center subtle heart node */}
            <motion.g
              style={{
                opacity: prefersReducedMotion ? 1 : floatingOpacity,
              }}
            >
              <circle cx="230" cy="130" r="10" fill="#FFFFFF" stroke="#E6C9D4" strokeWidth="1" />
              <path
                d="M230 134.8l-0.7-0.6C227 132 225.5 130.6 225.5 129c0-1.3 1-2.3 2.3-2.3.7 0 1.4.4 1.8.9l.4.5.4-.5c.4-.5 1.1-.9 1.8-.9 1.3 0 2.3 1 2.3 2.3 0 1.6-1.5 3-3.8 5.2l-.7.6z"
                fill="#C91670"
              />
            </motion.g>
          </svg>
        </div>

        {/* Three Subtle Privacy Visual Details */}
        <div className="mx-auto max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-b border-sand/70 py-5 text-center">
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#C91670]" />
              <span className="h-[1px] w-5 bg-[#C91670]/50" />
              <span className="h-2 w-2 rounded-full bg-[#AA9788]" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-espresso">
              Private Calls
            </p>
          </div>

          <div className="flex flex-col items-center gap-2 sm:border-x sm:border-sand/70 sm:px-4">
            <div className="flex items-center gap-1">
              <span className="h-3.5 w-3 rounded-[2px] border border-[#C91670]/60 bg-pure-white" />
              <span className="h-3.5 w-3 -ml-1.5 rounded-[2px] border border-sand bg-[#F5D5E5]/60" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-espresso">
              Shared Memories
            </p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full border border-sand px-2.5 py-0.5 bg-pure-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-[#C91670]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#302823]/75" />
            </div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-espresso">
              Just Two People
            </p>
          </div>
        </div>

        {/* Refined Privacy CTA */}
        <div className="text-center">
          <Link
            href="/how-privacy-works"
            className="group relative inline-flex items-center gap-2 pb-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition-colors hover:text-[#C91670]"
          >
            <span>How privacy works</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#C91670] transition-transform duration-300 group-hover:translate-x-1" />
            <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#C91670]/45 transition-all duration-300 group-hover:h-[2px] group-hover:bg-[#C91670]" />
          </Link>
        </div>
      </div>
    </section>
  );
}
