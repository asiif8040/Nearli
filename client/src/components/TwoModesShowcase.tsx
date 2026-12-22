"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono font-semibold text-[#C91670]">{num}</span>
      <span className="h-[1px] w-6 bg-[#C91670]/45" />
      <span>{label}</span>
    </div>
  );
}

function CoupleIllustration({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 320 200"
      fill="none"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      {/* Soft warm radial aura */}
      <circle cx="160" cy="112" r="76" fill="#F5D5E5" opacity="0.45" />
      <circle cx="160" cy="112" r="46" fill="#E98AB8" opacity="0.18" />

      {/* Ground horizon arc */}
      <path
        d="M36 168 Q160 152 284 168"
        stroke="#D8C5B3"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Delicate connecting arc between the two silhouettes */}
      <motion.path
        d="M114 96 Q160 66 206 96"
        stroke="#C91670"
        strokeWidth="1.5"
        strokeDasharray="4 4"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.4 }}
        whileInView={{ pathLength: 1, opacity: 0.85 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.9, delay: 0.2 }}
      />

      {/* Left silhouette (leaning slightly right) */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { x: hovered ? 5 : 0, y: hovered ? -2 : 0 }
        }
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <circle cx="110" cy="84" r="14" fill="#302823" opacity="0.88" />
        <path
          d="M84 162 C84 128, 96 108, 112 108 C128 108, 138 128, 138 162 Z"
          fill="#AA9788"
        />
        <path
          d="M92 162 C92 134, 101 116, 112 116 C123 116, 130 134, 130 162 Z"
          fill="#756356"
          opacity="0.35"
        />
      </motion.g>

      {/* Right silhouette (leaning slightly left) */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { x: hovered ? -5 : 0, y: hovered ? -2 : 0 }
        }
        transition={{ duration: 0.45, ease: "easeOut" }}
      >
        <circle cx="210" cy="86" r="13.5" fill="#302823" opacity="0.88" />
        <path
          d="M184 162 C184 128, 195 110, 210 110 C225 110, 236 128, 236 162 Z"
          fill="#C9B3A0"
        />
        <path
          d="M192 162 C192 135, 200 118, 210 118 C220 118, 228 135, 228 162 Z"
          fill="#E98AB8"
          opacity="0.28"
        />
      </motion.g>

      {/* Center floating heart motif */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : {
                y: hovered ? -6 : [0, -4, 0],
                scale: hovered ? 1.12 : 1,
              }
        }
        transition={
          hovered
            ? { duration: 0.35, ease: "easeOut" }
            : { duration: 3.6, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ transformOrigin: "160px 64px" }}
      >
        <circle cx="160" cy="64" r="14" fill="#FFFFFF" opacity="0.85" />
        <path
          d="M160 72.2l-1-0.9C154.6 67.4 152 65 152 62.1c0-2.3 1.8-4 4-4 1.3 0 2.5.6 3.3 1.6l.7.9.7-.9c.8-1 2-1.6 3.3-1.6 2.2 0 4 1.7 4 4 0 2.9-2.6 5.3-7 9.2l-1 .9z"
          fill="#C91670"
        />
      </motion.g>

      {/* Subtle floating sparkles */}
      <motion.path
        d="M72 58l1.6 5.4L79 65l-5.4 1.6L72 72l-1.6-5.4L65 65l5.4-1.6L72 58z"
        fill="#C91670"
        opacity="0.55"
        animate={reducedMotion ? undefined : { y: hovered ? -5 : 0, opacity: hovered ? 0.9 : 0.55 }}
        transition={{ duration: 0.4 }}
      />
      <motion.circle
        cx="248"
        cy="60"
        r="3.5"
        fill="#E98AB8"
        animate={reducedMotion ? undefined : { y: hovered ? -6 : 0 }}
        transition={{ duration: 0.45 }}
      />
      <circle cx="236" cy="44" r="2" fill="#C91670" opacity="0.45" />
    </svg>
  );
}

function FriendsIllustration({
  hovered,
  reducedMotion,
}: {
  hovered: boolean;
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 320 200"
      fill="none"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      {/* Soft sage-aqua pastel aura */}
      <circle cx="160" cy="112" r="76" fill="#D9EAE6" opacity="0.65" />
      <circle cx="160" cy="112" r="46" fill="#B8D4CE" opacity="0.35" />

      {/* Ground baseline */}
      <path
        d="M36 168 Q160 156 284 168"
        stroke="#B8CEC8"
        strokeWidth="1.5"
        strokeLinecap="round"
      />

      {/* Playful geometric shapes (dice, star, sketch stroke) */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { y: hovered ? -6 : [0, -3, 0], rotate: hovered ? -6 : 0 }
        }
        transition={
          hovered
            ? { duration: 0.4, ease: "easeOut" }
            : { duration: 4.2, repeat: Infinity, ease: "easeInOut" }
        }
        style={{ transformOrigin: "80px 58px" }}
      >
        <rect
          x="66"
          y="44"
          width="26"
          height="26"
          rx="6"
          fill="#FFFFFF"
          stroke="#7FA89F"
          strokeWidth="1.4"
        />
        <circle cx="74" cy="52" r="2" fill="#3A7D74" />
        <circle cx="84" cy="62" r="2" fill="#3A7D74" />
        <circle cx="79" cy="57" r="2" fill="#C91670" opacity="0.7" />
      </motion.g>

      {/* Center playful speech / banter waves */}
      <motion.path
        d="M138 66 Q160 52 182 66"
        stroke="#3A7D74"
        strokeWidth="1.8"
        strokeLinecap="round"
        animate={reducedMotion ? undefined : { y: hovered ? -4 : 0 }}
        transition={{ duration: 0.35 }}
      />
      <motion.path
        d="M146 75 Q160 66 174 75"
        stroke="#7FA89F"
        strokeWidth="1.5"
        strokeLinecap="round"
        animate={reducedMotion ? undefined : { y: hovered ? -2 : 0 }}
        transition={{ duration: 0.35 }}
      />

      {/* Right floating sketch star */}
      <motion.path
        d="M244 48l2.2 6.8L253 57l-6.8 2.2L244 66l-2.2-6.8L235 57l6.8-2.2L244 48z"
        fill="#3A7D74"
        opacity="0.7"
        animate={
          reducedMotion
            ? undefined
            : { y: hovered ? -5 : 0, rotate: hovered ? 18 : 0 }
        }
        transition={{ duration: 0.45 }}
        style={{ transformOrigin: "244px 57px" }}
      />

      {/* Friend A */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { x: hovered ? -3 : 0, y: hovered ? -3 : 0 }
        }
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <circle cx="116" cy="88" r="13.5" fill="#302823" opacity="0.88" />
        <path
          d="M90 162 C90 128, 102 110, 116 110 C130 110, 142 128, 142 162 Z"
          fill="#7FA89F"
        />
        <path
          d="M98 162 C98 136, 106 118, 116 118 C126 118, 134 136, 134 162 Z"
          fill="#3A7D74"
          opacity="0.28"
        />
      </motion.g>

      {/* Friend B */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { x: hovered ? 3 : 0, y: hovered ? -3 : 0 }
        }
        transition={{ duration: 0.4, ease: "easeOut" }}
      >
        <circle cx="204" cy="86" r="14" fill="#302823" opacity="0.88" />
        <path
          d="M178 162 C178 128, 189 109, 204 109 C219 109, 230 128, 230 162 Z"
          fill="#C9B3A0"
        />
        <path
          d="M186 162 C186 135, 194 118, 204 118 C214 118, 222 135, 222 162 Z"
          fill="#7FA89F"
          opacity="0.25"
        />
      </motion.g>

      {/* Shared game token / dot at center */}
      <motion.circle
        cx="160"
        cy="132"
        r="5"
        fill="#3A7D74"
        opacity="0.75"
        animate={reducedMotion ? undefined : { scale: hovered ? 1.2 : 1 }}
        transition={{ duration: 0.3 }}
      />
      <circle cx="256" cy="86" r="3" fill="#AA9788" opacity="0.55" />
    </svg>
  );
}

export function TwoModesShowcase() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [coupleHover, setCoupleHover] = useState(false);
  const [friendsHover, setFriendsHover] = useState(false);

  return (
    <section className="py-20 sm:py-28 border-b border-sand/60 bg-warm-ivory overflow-hidden">
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-12">
        <div className="flex flex-col gap-3">
          <Eyebrow num="06" label="Two Modes" />
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.038em] leading-[1.02] text-espresso">
            Love or friendship.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {/* COUPLE MODE CARD */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            onMouseEnter={() => setCoupleHover(true)}
            onMouseLeave={() => setCoupleHover(false)}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#E6C9D4] bg-gradient-to-br from-[#FBF4F0] via-[#F7EAE5] to-[#F5D5E5]/55 p-8 sm:p-11 shadow-soft transition-shadow duration-300 hover:border-[#C91670]/45 hover:shadow-editorial"
          >
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C91670]" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
                  Couple Mode
                </p>
              </div>
              <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.08] text-espresso max-w-sm">
                Warm rituals for two partners.
              </h3>
              <p className="text-sm text-muted-brown max-w-sm leading-relaxed">
                Date wheel · Romantic decks · Countdowns · Open When letters
              </p>
            </div>

            <div className="relative z-10 my-6 sm:my-8 mx-auto w-full max-w-[300px]">
              <CoupleIllustration
                hovered={coupleHover}
                reducedMotion={prefersReducedMotion}
              />
            </div>

            <div className="relative z-10">
              <Link
                href="/start?mode=couple"
                className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-pure-white transition-all duration-300 hover:bg-[#A6115B] shadow-sm"
              >
                <span>Start Couple Mode</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>

          {/* FRIENDS MODE CARD */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            whileHover={prefersReducedMotion ? undefined : { y: -4 }}
            onMouseEnter={() => setFriendsHover(true)}
            onMouseLeave={() => setFriendsHover(false)}
            className="group relative flex flex-col justify-between overflow-hidden rounded-[28px] border border-[#C6DBD6] bg-gradient-to-br from-[#F6F8F6] via-[#ECF3F1] to-[#DFECE9] p-8 sm:p-11 shadow-soft transition-shadow duration-300 hover:border-[#3A7D74]/50 hover:shadow-editorial"
          >
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#3A7D74]" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#3A7D74]">
                  Friends Mode
                </p>
              </div>
              <h3 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.08] text-espresso max-w-sm">
                Sharp banter for best friends.
              </h3>
              <p className="text-sm text-muted-brown max-w-sm leading-relaxed">
                Board games · Playful dares · Check-ins · Shared sketches
              </p>
            </div>

            <div className="relative z-10 my-6 sm:my-8 mx-auto w-full max-w-[300px]">
              <FriendsIllustration
                hovered={friendsHover}
                reducedMotion={prefersReducedMotion}
              />
            </div>

            <div className="relative z-10">
              <Link
                href="/for-friends"
                className="inline-flex items-center gap-2 rounded-full bg-[#2E5E58] px-6 py-3.5 text-xs font-medium uppercase tracking-[0.14em] text-pure-white transition-all duration-300 hover:bg-[#234944] shadow-sm"
              >
                <span>Explore Friends Mode</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
