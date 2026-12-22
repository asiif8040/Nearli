"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { id: "philosophy", label: "Our Philosophy" },
  { id: "private-calls", label: "Private Calls" },
  { id: "two-person-rooms", label: "Two-Person Rooms" },
  { id: "memories", label: "Memories" },
  { id: "principles", label: "Privacy Principles" },
];

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono font-semibold text-[#C91670]">{num}</span>
      <span className="h-[1px] w-6 bg-[#C91670]/45" />
      <span>{label}</span>
    </div>
  );
}

/* ---------------- HERO ILLUSTRATION ---------------- */
function HeroPrivacyVisual({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative mx-auto max-w-lg">
      <svg
        viewBox="0 0 420 260"
        fill="none"
        className="w-full h-auto overflow-visible"
        aria-hidden="true"
      >
        <circle cx="210" cy="130" r="110" fill="#F5D5E5" opacity="0.35" />

        {/* Protective boundary */}
        <motion.rect
          x="44"
          y="28"
          width="332"
          height="204"
          rx="102"
          fill="#FFFFFF"
          fillOpacity="0.6"
          stroke="#D8C5B3"
          strokeWidth="1.4"
          initial={reducedMotion ? false : { scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: "210px 130px" }}
        />
        <motion.rect
          x="56"
          y="40"
          width="308"
          height="180"
          rx="90"
          stroke="#C91670"
          strokeOpacity="0.3"
          strokeWidth="1"
          strokeDasharray="4 5"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.25 }}
        />

        {/* Floating Video Call Pill */}
        <motion.g
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: [0, -3, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.35 },
            y: { duration: 4, repeat: Infinity, ease: "easeInOut" },
          }}
        >
          <rect x="180" y="54" width="60" height="24" rx="12" fill="#FFFFFF" stroke="#E6C9D4" strokeWidth="1.2" />
          <circle cx="194" cy="66" r="3.5" fill="#C91670" />
          <line x1="205" y1="62" x2="205" y2="70" stroke="#AA9788" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="212" y1="59" x2="212" y2="73" stroke="#C91670" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="219" y1="61" x2="219" y2="71" stroke="#AA9788" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="226" y1="63" x2="226" y2="69" stroke="#AA9788" strokeWidth="1.8" strokeLinecap="round" />
        </motion.g>

        {/* Floating Photo Card */}
        <motion.g
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: [0, -3.5, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.45 },
            y: { duration: 4.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 },
          }}
        >
          <rect x="108" y="62" width="38" height="44" rx="6" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.2" />
          <rect x="113" y="67" width="28" height="24" rx="3" fill="#F5D5E5" opacity="0.7" />
          <path
            d="M127 83.5l-0.6-0.5C123.8 80.7 122 79 122 77c0-1.4 1.1-2.5 2.5-2.5.8 0 1.6.4 2.1 1l.4.6.4-.6c.5-.6 1.3-1 2.1-1 1.4 0 2.5 1.1 2.5 2.5 0 2-1.8 3.7-4.4 6l-.6.5z"
            fill="#C91670"
          />
        </motion.g>

        {/* Floating Message Card */}
        <motion.g
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: [0, -3, 0] }}
          transition={{
            opacity: { duration: 0.6, delay: 0.5 },
            y: { duration: 4.2, repeat: Infinity, ease: "easeInOut", delay: 0.9 },
          }}
        >
          <rect x="272" y="64" width="44" height="30" rx="9" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.2" />
          <rect x="280" y="73" width="26" height="3.5" rx="1.75" fill="#E9DED2" />
          <rect x="280" y="81" width="18" height="3.5" rx="1.75" fill="#F5D5E5" />
        </motion.g>

        {/* Connecting pink line */}
        <motion.line
          x1="146"
          y1="150"
          x2="274"
          y2="150"
          stroke="#C91670"
          strokeWidth="1.8"
          strokeLinecap="round"
          initial={reducedMotion ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.85, delay: 0.25 }}
        />

        {/* Participant 1 */}
        <motion.g
          initial={reducedMotion ? false : { x: -24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <circle cx="126" cy="150" r="30" fill="#F7F3ED" stroke="#D8C5B3" strokeWidth="1.3" />
          <circle cx="126" cy="138" r="8.5" fill="#302823" opacity="0.88" />
          <path d="M111 168 C111 155, 117 149, 126 149 C135 149, 141 155, 141 168 Z" fill="#AA9788" />
        </motion.g>

        {/* Participant 2 */}
        <motion.g
          initial={reducedMotion ? false : { x: 24, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        >
          <circle cx="294" cy="150" r="30" fill="#F7F3ED" stroke="#D8C5B3" strokeWidth="1.3" />
          <circle cx="294" cy="138" r="8.5" fill="#302823" opacity="0.88" />
          <path d="M279 168 C279 155, 285 149, 294 149 C303 149, 309 155, 309 168 Z" fill="#C9B3A0" />
        </motion.g>

        {/* Center Heart Node */}
        <motion.g
          initial={reducedMotion ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.55 }}
          style={{ transformOrigin: "210px 150px" }}
        >
          <circle cx="210" cy="150" r="12" fill="#FFFFFF" stroke="#E6C9D4" strokeWidth="1.2" />
          <path
            d="M210 155.2l-0.8-0.7C206.7 152.2 205 150.7 205 148.8c0-1.4 1.1-2.5 2.5-2.5.8 0 1.6.4 2 1l.5.6.5-.6c.4-.6 1.2-1 2-1 1.4 0 2.5 1.1 2.5 2.5 0 1.9-1.7 3.4-4.2 5.7l-.8.7z"
            fill="#C91670"
          />
        </motion.g>
      </svg>
    </div>
  );
}

/* ---------------- FEATURE VISUALS ---------------- */
function PeerCallVisual({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="rounded-[26px] border border-sand bg-pure-white p-6 sm:p-8 shadow-soft">
      <svg viewBox="0 0 360 190" fill="none" className="w-full h-auto" aria-hidden="true">
        {/* Browser A */}
        <rect x="16" y="34" width="112" height="122" rx="14" fill="#FBF7F2" stroke="#D8C5B3" strokeWidth="1.4" />
        <circle cx="32" cy="48" r="2.5" fill="#C91670" />
        <circle cx="41" cy="48" r="2.5" fill="#D8C5B3" />
        <circle cx="72" cy="90" r="16" fill="#E9DED2" />
        <circle cx="72" cy="84" r="6" fill="#302823" opacity="0.85" />
        <path d="M61 103 C61 95, 65 92, 72 92 C79 92, 83 95, 83 103 Z" fill="#AA9788" />
        <rect x="44" y="128" width="56" height="12" rx="6" fill="#F5D5E5" />
        <text x="72" y="137" textAnchor="middle" fill="#C91670" fontSize="7" fontWeight="700" fontFamily="monospace">
          YOU
        </text>

        {/* Browser B */}
        <rect x="232" y="34" width="112" height="122" rx="14" fill="#FBF7F2" stroke="#D8C5B3" strokeWidth="1.4" />
        <circle cx="248" cy="48" r="2.5" fill="#3A7D74" />
        <circle cx="257" cy="48" r="2.5" fill="#D8C5B3" />
        <circle cx="288" cy="90" r="16" fill="#E9DED2" />
        <circle cx="288" cy="84" r="6" fill="#302823" opacity="0.85" />
        <path d="M277 103 C277 95, 281 92, 288 92 C295 92, 299 95, 299 103 Z" fill="#C9B3A0" />
        <rect x="260" y="128" width="56" height="12" rx="6" fill="#E9F2F0" />
        <text x="288" y="137" textAnchor="middle" fill="#3A7D74" fontSize="7" fontWeight="700" fontFamily="monospace">
          PARTNER
        </text>

        {/* Direct WebRTC Connection */}
        <motion.line
          x1="134"
          y1="95"
          x2="226"
          y2="95"
          stroke="#C91670"
          strokeWidth="2"
          strokeDasharray="4 4"
          initial={reducedMotion ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8 }}
        />

        {/* Recording-disabled badge */}
        <rect x="148" y="54" width="64" height="22" rx="11" fill="#FFFFFF" stroke="#E6C9D4" strokeWidth="1.2" />
        <circle cx="161" cy="65" r="4" stroke="#C91670" strokeWidth="1.3" />
        <line x1="158" y1="68" x2="164" y2="62" stroke="#C91670" strokeWidth="1.3" />
        <text x="187" y="68" textAnchor="middle" fill="#302823" fontSize="7" fontWeight="600" fontFamily="monospace">
          NO REC
        </text>

        <rect x="150" y="114" width="60" height="18" rx="9" fill="#F7F3ED" stroke="#D8C5B3" strokeWidth="1" />
        <text x="180" y="126" textAnchor="middle" fill="#756356" fontSize="7" fontWeight="600" fontFamily="monospace">
          WEBRTC
        </text>
      </svg>
    </div>
  );
}

function TwoPersonRoomVisual({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="rounded-[26px] border border-sand bg-pure-white p-6 sm:p-8 shadow-soft">
      <svg viewBox="0 0 360 190" fill="none" className="w-full h-auto" aria-hidden="true">
        <motion.rect
          x="28"
          y="22"
          width="304"
          height="146"
          rx="20"
          fill="#FBF7F2"
          stroke="#C91670"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          initial={reducedMotion ? false : { pathLength: 0.3 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.9 }}
        />

        {/* Invite token bar */}
        <rect x="46" y="38" width="170" height="22" rx="11" fill="#FFFFFF" stroke="#E9DED2" strokeWidth="1.1" />
        <circle cx="60" cy="49" r="3.5" fill="#C91670" />
        <text x="136" y="52" textAnchor="middle" fill="#756356" fontSize="7.5" fontFamily="monospace">
          room/3EQGWW?token=•••
        </text>

        {/* 2/2 cap badge */}
        <rect x="252" y="38" width="62" height="22" rx="11" fill="#F5D5E5" />
        <text x="283" y="52" textAnchor="middle" fill="#C91670" fontSize="8" fontWeight="700" fontFamily="monospace">
          2 / 2 MAX
        </text>

        {/* Seat 1 & Seat 2 */}
        <rect x="46" y="76" width="84" height="74" rx="14" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.2" />
        <circle cx="88" cy="103" r="10" fill="#302823" opacity="0.85" />
        <path d="M72 134 C72 121, 78 115, 88 115 C98 115, 104 121, 104 134 Z" fill="#AA9788" />

        <rect x="144" y="76" width="84" height="74" rx="14" fill="#FFFFFF" stroke="#C91670" strokeOpacity="0.45" strokeWidth="1.2" />
        <circle cx="186" cy="103" r="10" fill="#302823" opacity="0.85" />
        <path d="M170 134 C170 121, 176 115, 186 115 C196 115, 202 121, 202 134 Z" fill="#C91670" opacity="0.7" />

        {/* Blocked 3rd seat */}
        <rect
          x="242"
          y="76"
          width="72"
          height="74"
          rx="14"
          fill="#F7F3ED"
          stroke="#D8C5B3"
          strokeDasharray="4 4"
          strokeWidth="1.2"
        />
        <text x="278" y="110" textAnchor="middle" fill="#AA9788" fontSize="8" fontWeight="700" fontFamily="monospace">
          403
        </text>
        <text x="278" y="123" textAnchor="middle" fill="#AA9788" fontSize="7" fontFamily="monospace">
          LOCKED
        </text>
      </svg>
    </div>
  );
}

function ScrapbookMemoriesVisual({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="rounded-[26px] border border-sand bg-pure-white p-6 sm:p-8 shadow-soft">
      <svg viewBox="0 0 360 190" fill="none" className="w-full h-auto" aria-hidden="true">
        <circle cx="180" cy="98" r="76" fill="#F5D5E5" opacity="0.35" />
        {/* Polaroid 1 */}
        <motion.g
          initial={reducedMotion ? false : { rotate: -3, y: 8 }}
          whileInView={{ rotate: -6, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65 }}
          style={{ transformOrigin: "110px 100px" }}
        >
          <rect x="64" y="34" width="90" height="110" rx="8" fill="#FFFFFF" stroke="#D8C5B3" strokeWidth="1.3" />
          <rect x="73" y="43" width="72" height="66" rx="4" fill="#F5D5E5" opacity="0.65" />
          <path
            d="M109 86l-1.2-1.1C103.5 80.9 100.5 78.1 100.5 74.5c0-2.7 2.1-4.8 4.8-4.8 1.6 0 3.1.8 4 2l.7.9.7-.9c.9-1.2 2.4-2 4-2 2.7 0 4.8 2.1 4.8 4.8 0 3.6-3 6.4-7.3 10.4l-1.2 1.1z"
            fill="#C91670"
          />
          <rect x="80" y="121" width="44" height="5" rx="2.5" fill="#E9DED2" />
        </motion.g>

        {/* Note Card */}
        <motion.g
          initial={reducedMotion ? false : { rotate: 2, y: 8 }}
          whileInView={{ rotate: 4, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.65, delay: 0.1 }}
          style={{ transformOrigin: "238px 98px" }}
        >
          <rect x="184" y="44" width="112" height="96" rx="10" fill="#FBF7F2" stroke="#D8C5B3" strokeWidth="1.3" />
          <circle cx="202" cy="62" r="4" fill="#C91670" />
          <rect x="214" y="59" width="54" height="5" rx="2.5" fill="#302823" opacity="0.7" />
          <rect x="198" y="80" width="80" height="4" rx="2" fill="#D8C5B3" />
          <rect x="198" y="92" width="72" height="4" rx="2" fill="#D8C5B3" />
          <rect x="198" y="104" width="56" height="4" rx="2" fill="#E98AB8" opacity="0.65" />
          <rect x="198" y="120" width="74" height="12" rx="6" fill="#FFFFFF" stroke="#E9DED2" strokeWidth="1" />
          <text x="235" y="129" textAnchor="middle" fill="#756356" fontSize="6.8" fontWeight="600" fontFamily="monospace">
            SAVED BY YOU
          </text>
        </motion.g>
      </svg>
    </div>
  );
}

export function HowPrivacyWorksClient() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeNav, setActiveNav] = useState(NAV_ITEMS[0].id);

  useEffect(() => {
    const sections = NAV_ITEMS.map((item) => document.getElementById(item.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id);
          }
        }
      },
      { rootMargin: "-35% 0px -50% 0px", threshold: 0.01 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <article className="bg-warm-ivory text-espresso">
      {/* HERO SECTION */}
      <section className="pt-28 pb-16 sm:pt-36 sm:pb-20 border-b border-sand/60">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12">
          <div className="mb-8">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.14em] text-muted-brown hover:text-[#C91670] transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Home</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <Eyebrow num="Privacy" label="How Privacy Works" />
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold tracking-[-0.038em] leading-[1.03] text-espresso">
                Some moments are meant to stay{" "}
                <span className="text-[#C91670] font-normal italic">
                  between two people.
                </span>
              </h1>
              <p className="text-base sm:text-lg leading-relaxed text-muted-brown max-w-xl">
                When you share a laugh on a late-night call, take a silly snapshot, or write a note meant only for your favourite person, no platform should sit in the middle watching or exploiting it. Here is exactly how NEARLI is designed.
              </p>
            </div>

            <div className="lg:col-span-6">
              <HeroPrivacyVisual reducedMotion={prefersReducedMotion} />
            </div>
          </div>
        </div>
      </section>

      {/* STICKY SECTION NAVIGATION */}
      <nav
        aria-label="Privacy sections"
        className="sticky top-[64px] z-30 border-b border-sand/70 bg-warm-ivory/90 backdrop-blur-md"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 flex items-center gap-6 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map((item) => {
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className={cn(
                  "relative shrink-0 py-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors cursor-pointer",
                  isActive ? "text-[#C91670]" : "text-muted-brown hover:text-espresso"
                )}
              >
                {item.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#C91670]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* OUR PHILOSOPHY + COMPARISON */}
      <section
        id="philosophy"
        className="scroll-mt-32 py-16 sm:py-24 border-b border-sand/60 bg-pure-white/70"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 space-y-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-end">
            <div className="lg:col-span-7 space-y-4">
              <Eyebrow num="00" label="Our Philosophy" />
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-[-0.03em] leading-[1.08] text-espresso">
                Built for quiet connection,{" "}
                <span className="text-[#C91670] font-normal italic">
                  not public attention.
                </span>
              </h2>
            </div>
            <p className="lg:col-span-5 text-sm sm:text-base text-muted-brown leading-relaxed">
              Most social apps are built to keep you scrolling, collect profiles, and turn private moments into engagement metrics. NEARLI was built for the opposite purpose: a calm corner for two people — with no public feeds and no advertising trackers.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-[24px] border border-sand bg-warm-ivory/60 p-7 sm:p-9 space-y-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-brown">
                Traditional social platforms
              </p>
              <ul className="space-y-3 text-sm sm:text-base text-muted-brown">
                <li className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-taupe" />
                  <span>Public feeds &amp; algorithmic timelines</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-taupe" />
                  <span>Profile-driven experiences</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-taupe" />
                  <span>Engagement-focused interactions</span>
                </li>
              </ul>
            </div>

            <div className="rounded-[24px] border border-[#E6C9D4] bg-gradient-to-br from-[#FBF4F0] to-[#F5D5E5]/45 p-7 sm:p-9 space-y-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
                NEARLI
              </p>
              <ul className="space-y-3 text-sm sm:text-base text-espresso font-medium">
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-[#C91670]" />
                  <span>Private rooms</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-[#C91670]" />
                  <span>Exactly two participants</span>
                </li>
                <li className="flex items-center gap-3">
                  <span className="h-2 w-2 rounded-full bg-[#C91670]" />
                  <span>Shared moments and activities</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* PRIVACY JOURNEY: YOU -> PRIVATE ROOM -> YOUR PARTNER */}
      <section className="py-14 sm:py-18 border-b border-sand/60 bg-soft-nude/35">
        <div className="mx-auto max-w-[1100px] px-5 sm:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {[
              { label: "You", sub: "Your browser" },
              { label: "Private Room", sub: "2-person invite" },
              { label: "Your Partner", sub: "Shared moment" },
            ].map((node, idx) => (
              <React.Fragment key={node.label}>
                <div className="flex flex-col items-center text-center gap-2">
                  <span
                    className={cn(
                      "flex h-12 w-12 items-center justify-center rounded-full border font-mono text-xs font-semibold",
                      idx === 1
                        ? "border-[#C91670] bg-[#C91670] text-pure-white shadow-sm"
                        : "border-sand bg-pure-white text-espresso"
                    )}
                  >
                    0{idx + 1}
                  </span>
                  <p className="font-display text-lg font-semibold text-espresso">
                    {node.label}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.16em] text-muted-brown">
                    {node.sub}
                  </p>
                </div>

                {idx < 2 && (
                  <div className="relative flex items-center justify-center w-0.5 h-10 md:h-0.5 md:w-32 bg-gradient-to-b md:bg-gradient-to-r from-[#C91670]/35 via-[#C91670] to-[#C91670]/35">
                    {!prefersReducedMotion && (
                      <motion.span
                        animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.2, 0.85] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                        className="h-2.5 w-2.5 rounded-full bg-[#C91670]"
                      />
                    )}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE 01: PEER-TO-PEER VIDEO CALLS */}
      <section
        id="private-calls"
        className="scroll-mt-32 py-16 sm:py-24 border-b border-sand/60"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <Eyebrow num="01" label="WebRTC Calls" />
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-espresso">
              Peer-to-peer video calls, never recorded
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-brown max-w-lg">
              When you start a video call inside a private room, NEARLI uses WebRTC to connect both browsers directly whenever a direct path is available, with STUN/TURN relay support only when network conditions require it. We never record, watch, archive, or store your video or audio streams.
            </p>
          </div>
          <div className="lg:col-span-6">
            <PeerCallVisual reducedMotion={prefersReducedMotion} />
          </div>
        </div>
      </section>

      {/* FEATURE 02: PRIVATE TWO-PERSON ROOMS */}
      <section
        id="two-person-rooms"
        className="scroll-mt-32 py-16 sm:py-24 border-b border-sand/60 bg-pure-white/60"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 order-2 lg:order-1">
            <TwoPersonRoomVisual reducedMotion={prefersReducedMotion} />
          </div>
          <div className="lg:col-span-6 order-1 lg:order-2 space-y-4">
            <Eyebrow num="02" label="Strict Room Cap" />
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-espresso">
              Private two-seat rooms with strict limits
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-brown max-w-lg">
              Every room is created with a random 6-character code and a cryptographically generated invite token checked via timing-safe comparison. Rooms are strictly capped at two participants — any third visitor is automatically rejected with a 403 error.
            </p>
          </div>
        </div>
      </section>

      {/* FEATURE 03: TEMPORARY ROOM EXPERIENCE */}
      <section className="py-16 sm:py-24 border-b border-sand/60">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 space-y-10">
          <div className="max-w-2xl space-y-4">
            <Eyebrow num="03" label="Temporary Sessions" />
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-espresso">
              Short-lived rooms by design (24-hour auto-expiry)
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-brown">
              Private rooms automatically expire after 24 hours, and the room owner can permanently end a room at any time — revoking the invitation link and disconnecting both participants. Ending a temporary room stops the live session while keeping any separately saved memories untouched.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { step: "01", title: "Create room", desc: "Generate a 6-char code & private token." },
              { step: "02", title: "Invite partner", desc: "Share your link with one person." },
              { step: "03", title: "Share moments", desc: "Play games, talk, and sketch together." },
              { step: "04", title: "Leave or end room", desc: "Expires in 24h or ends immediately." },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-[22px] border border-sand bg-pure-white p-6 space-y-2"
              >
                <span className="font-mono text-xs font-semibold text-[#C91670]">
                  {item.step}
                </span>
                <h3 className="font-display text-xl font-semibold text-espresso">
                  {item.title}
                </h3>
                <p className="text-sm text-muted-brown">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURE 04: YOUR MEMORIES STAY YOURS */}
      <section
        id="memories"
        className="scroll-mt-32 py-16 sm:py-24 border-b border-sand/60 bg-pure-white/60"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 gap-10 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <Eyebrow num="04" label="Your Memories" />
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-espresso">
              Your photos &amp; memories stay yours
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-brown max-w-lg">
              Our Photobooth processes camera frames locally inside your browser tab and downloads PNGs straight to your device. When you choose to save scrapbook entries or memories, local studio items stay in your browser unless you upload media through Cloudinary-backed storage — and ending a live room never deletes your saved memories.
            </p>
          </div>
          <div className="lg:col-span-6">
            <ScrapbookMemoriesVisual reducedMotion={prefersReducedMotion} />
          </div>
        </div>
      </section>

      {/* FEATURE 05: NO UNNECESSARY TRACKING + HONEST TRANSPARENCY */}
      <section
        id="principles"
        className="scroll-mt-32 py-16 sm:py-24 border-b border-sand/60"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-12 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-6 space-y-4">
            <Eyebrow num="05" label="Privacy Principles" />
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-espresso">
              No advertising trackers or public feeds
            </h2>
            <p className="text-sm sm:text-base leading-relaxed text-muted-brown max-w-lg">
              NEARLI does not run third-party advertising networks, sell behavioural profiles, or expose your private rooms to search engines or public feeds.
            </p>
          </div>

          <div className="lg:col-span-6 rounded-[24px] border border-sand bg-soft-nude/55 p-7 sm:p-9 space-y-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C91670]">
              Honest transparency
            </p>
            <p className="text-sm leading-relaxed text-espresso/85">
              All production transport runs over HTTPS/TLS. Active private rooms and game states are stored temporarily in MongoDB with a 24-hour expiry, optional uploaded media is handled via Cloudinary, and WebRTC calls use direct peer-to-peer connections with TURN relay fallback when required. We only state privacy guarantees that are genuinely built into the codebase.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 sm:py-28 bg-gradient-to-b from-warm-ivory to-[#F5E6EC]/45">
        <div className="mx-auto max-w-3xl px-5 sm:px-8 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-[-0.035em] text-espresso">
            Your little world.{" "}
            <span className="text-[#C91670] font-normal italic">
              Just the two of you.
            </span>
          </h2>
          <p className="text-sm sm:text-base text-muted-brown">
            Create a private room and make your next moment together.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/start"
              className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-pure-white transition hover:bg-[#A6115B] shadow-sm"
            >
              <span>Start Together</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/privacy"
              className="inline-flex items-center gap-1.5 rounded-full border border-espresso/25 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-espresso transition hover:bg-pure-white"
            >
              <span>Full Policy</span>
            </Link>
          </div>
        </div>
      </section>
    </article>
  );
}
