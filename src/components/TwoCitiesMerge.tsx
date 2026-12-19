"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn, formatTimeInZone, getDayPeriodInZone } from "@/lib/utils";

const CITY_PRESETS = [
  {
    id: "mumbai-london",
    label: "Mumbai / London",
    a: { name: "Mumbai", tz: "Asia/Kolkata" },
    b: { name: "London", tz: "Europe/London" },
  },
  {
    id: "nyc-tokyo",
    label: "New York / Tokyo",
    a: { name: "New York", tz: "America/New_York" },
    b: { name: "Tokyo", tz: "Asia/Tokyo" },
  },
  {
    id: "sf-berlin",
    label: "SF / Berlin",
    a: { name: "San Francisco", tz: "America/Los_Angeles" },
    b: { name: "Berlin", tz: "Europe/Berlin" },
  },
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

/* Miniature Left City SVG (warm beige/taupe skyline + dome + spire + glowing windows) */
function LeftCitySvg() {
  return (
    <svg
      viewBox="0 0 280 170"
      fill="none"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      {/* Soft clouds */}
      <ellipse cx="64" cy="36" rx="26" ry="9" fill="#E9DED2" opacity="0.7" />
      <ellipse cx="82" cy="34" rx="18" ry="7" fill="#FFFFFF" opacity="0.55" />
      <ellipse cx="195" cy="28" rx="20" ry="7" fill="#E9DED2" opacity="0.6" />

      {/* Ground base line */}
      <rect x="0" y="148" width="280" height="4" rx="2" fill="#AA9788" />
      <path d="M0 152 H280 V168 H0 Z" fill="#E9DED2" opacity="0.55" />

      {/* Distant lighter towers */}
      <rect x="18" y="88" width="32" height="60" rx="2" fill="#E9DED2" />
      <rect x="92" y="74" width="34" height="74" rx="2" fill="#E9DED2" />
      <rect x="198" y="82" width="36" height="66" rx="2" fill="#E9DED2" />

      {/* Foreground City A buildings */}
      <rect x="34" y="68" width="38" height="80" rx="2" fill="#D8C5B3" />
      <rect x="78" y="54" width="28" height="94" rx="2" fill="#C9B3A0" />
      <path d="M92 34 L94 54 H90 Z" fill="#AA9788" />

      {/* Coastal dome landmark */}
      <rect x="114" y="96" width="54" height="52" rx="2" fill="#D8C5B3" />
      <path d="M123 96 C123 70, 159 70, 159 96 Z" fill="#C9B3A0" />
      <circle cx="141" cy="70" r="2.5" fill="#C91670" />

      {/* Stepped modern tower near center edge */}
      <rect x="174" y="64" width="42" height="84" rx="2" fill="#AA9788" />
      <rect x="182" y="50" width="26" height="14" rx="1" fill="#C9B3A0" />
      <rect x="222" y="90" width="34" height="58" rx="2" fill="#D8C5B3" />
      <rect x="256" y="106" width="24" height="42" rx="2" fill="#C9B3A0" />

      {/* Glowing windows */}
      {[
        [42, 78], [56, 78], [42, 94], [56, 94], [42, 110], [56, 110],
        [86, 66], [96, 66], [86, 82], [96, 82], [86, 98],
        [124, 108], [138, 108], [152, 108], [124, 124], [152, 124],
        [182, 76], [198, 76], [182, 92], [198, 92], [182, 108], [198, 108],
        [232, 104], [244, 104], [232, 120],
        [264, 116],
      ].map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="5"
          height="7"
          rx="1"
          fill={i % 5 === 0 ? "#F5D5E5" : "#FFFBF5"}
          opacity={i % 3 === 0 ? 0.95 : 0.72}
        />
      ))}
    </svg>
  );
}

/* Miniature Right City SVG (clock tower spire + gabled roofs + rounded arch + glowing windows) */
function RightCitySvg() {
  return (
    <svg
      viewBox="0 0 280 170"
      fill="none"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      {/* Soft clouds */}
      <ellipse cx="90" cy="30" rx="22" ry="8" fill="#E9DED2" opacity="0.65" />
      <ellipse cx="212" cy="38" rx="28" ry="9" fill="#E9DED2" opacity="0.7" />
      <ellipse cx="228" cy="35" rx="16" ry="6" fill="#FFFFFF" opacity="0.5" />

      {/* Ground base line */}
      <rect x="0" y="148" width="280" height="4" rx="2" fill="#AA9788" />
      <path d="M0 152 H280 V168 H0 Z" fill="#E9DED2" opacity="0.55" />

      {/* Distant towers */}
      <rect x="44" y="84" width="32" height="64" rx="2" fill="#E9DED2" />
      <rect x="164" y="76" width="34" height="72" rx="2" fill="#E9DED2" />

      {/* Left-edge terrace buildings (meet City A cleanly!) */}
      <rect x="0" y="106" width="24" height="42" rx="2" fill="#C9B3A0" />
      <rect x="24" y="86" width="34" height="62" rx="2" fill="#D8C5B3" />

      {/* Clock tower landmark */}
      <rect x="68" y="48" width="28" height="100" rx="2" fill="#AA9788" />
      <path d="M68 48 L82 22 L96 48 Z" fill="#756356" />
      <circle cx="82" cy="64" r="6" fill="#F7F3ED" />
      <circle cx="82" cy="64" r="2.2" fill="#C91670" />

      {/* Rounded modern arch building */}
      <path d="M106 148 V86 C106 58, 150 58, 150 86 V148 Z" fill="#C9B3A0" />
      <path d="M120 148 V116 C120 102, 136 102, 136 116 V148 Z" fill="#756356" opacity="0.45" />

      {/* Gabled townhomes */}
      <path d="M160 148 V92 L180 74 L200 92 V148 Z" fill="#D8C5B3" />
      <rect x="206" y="66" width="36" height="82" rx="2" fill="#AA9788" />
      <rect x="248" y="90" width="26" height="58" rx="2" fill="#D8C5B3" />

      {/* Glowing windows */}
      {[
        [10, 116], [34, 98], [46, 98], [34, 114], [46, 114],
        [74, 80], [84, 80], [74, 96], [84, 96], [74, 112],
        [118, 78], [134, 78], [118, 92], [134, 92],
        [170, 98], [184, 98], [170, 114], [184, 114],
        [214, 78], [228, 78], [214, 94], [228, 94], [214, 110], [228, 110],
        [256, 102], [256, 118],
      ].map(([x, y], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width="5"
          height="7"
          rx="1"
          fill={i % 4 === 0 ? "#F5D5E5" : "#FFFBF5"}
          opacity={i % 3 === 0 ? 0.95 : 0.72}
        />
      ))}
    </svg>
  );
}

export function TwoCitiesMerge() {
  const [presetId, setPresetId] = useState(CITY_PRESETS[0].id);
  const [now, setNow] = useState<Date | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 30000);
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => {
      window.clearInterval(id);
      mq.removeEventListener("change", onChange);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Smooth scrub equivalent (~scrub: 1) — strictly scroll-linked & 100% reversible
  const smooth = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.4,
  });

  // Cities start separated and merge seamlessly at 0px gap around progress 0.78
  const leftX = useTransform(smooth, [0, 0.78, 1], ["-28%", "0%", "0%"]);
  const rightX = useTransform(smooth, [0, 0.78, 1], ["28%", "0%", "0%"]);
  const leftRotateY = useTransform(smooth, [0, 0.75, 1], [14, 0, 0]);
  const rightRotateY = useTransform(smooth, [0, 0.75, 1], [-14, 0, 0]);
  const cityScale = useTransform(smooth, [0, 0.8, 1], [0.92, 1.02, 1.03]);

  // Connection line draws across gap, then fades gently as cities lock flush
  const lineOpacity = useTransform(smooth, [0.1, 0.35, 0.72, 0.9], [0, 1, 1, 0.2]);
  const lineScaleX = useTransform(smooth, [0.1, 0.65], [0, 1]);

  // Raspberry-pink merge glow, tiny hearts, sparkles & sweeping light wave
  const mergeGlowOpacity = useTransform(smooth, [0.58, 0.82, 1], [0, 0.95, 0.78]);
  const mergeGlowScale = useTransform(smooth, [0.58, 0.88, 1], [0.5, 1.15, 1.25]);
  const heartsOpacity = useTransform(smooth, [0.64, 0.84, 1], [0, 1, 0.92]);
  const heartsY = useTransform(smooth, [0.64, 1], [24, -18]);
  const waveX = useTransform(smooth, [0.68, 1], ["-110%", "110%"]);
  const waveOpacity = useTransform(smooth, [0.68, 0.82, 0.98], [0, 0.55, 0]);

  // Subtle status copy crossfade (no layout shift)
  const apartOpacity = useTransform(smooth, [0, 0.45, 0.65], [1, 1, 0]);
  const mergedOpacity = useTransform(smooth, [0.65, 0.82, 1], [0, 1, 1]);

  const preset = CITY_PRESETS.find((p) => p.id === presetId) ?? CITY_PRESETS[0];

  return (
    <section
      ref={sectionRef}
      className={cn(
        "relative border-b border-sand/60 bg-warm-ivory",
        !reducedMotion && "h-[240vh] lg:h-[270vh]"
      )}
    >
      <div
        className={cn(
          "mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-0",
          !reducedMotion && "sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden"
        )}
      >
        {/* Header Row (exact existing text & city preset pills preserved) */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-end mb-8 sm:mb-10">
          <div className="lg:col-span-7 space-y-3">
            <Eyebrow num="01" label="Connection" />
            <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-[-0.035em] leading-[1.02] text-espresso">
              Two cities. One room.
            </h2>
          </div>

          <div className="lg:col-span-5 flex flex-wrap gap-2 lg:justify-end">
            {CITY_PRESETS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPresetId(item.id)}
                className={cn(
                  "rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-colors border cursor-pointer",
                  presetId === item.id
                    ? "bg-[#C91670] text-pure-white border-[#C91670]"
                    : "bg-transparent text-muted-brown border-sand hover:border-[#C91670] hover:text-[#C91670]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 3D Scroll-Driven Merge Stage */}
        <div className="relative border-t border-b border-sand/70 py-8 sm:py-12">
          {/* City Labels + Live Clocks */}
          <div className="mb-6 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
                {now ? getDayPeriodInZone(preset.a.tz, now) : "Local time"}
              </p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={preset.a.name}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="font-display text-2xl sm:text-3xl font-semibold text-espresso"
                >
                  {preset.a.name}
                </motion.p>
              </AnimatePresence>
              <p className="font-display text-2xl sm:text-3xl text-taupe tabular-nums">
                {now ? formatTimeInZone(preset.a.tz, now) : "—"}
              </p>
            </div>

            <div className="hidden sm:block relative h-5 w-44 text-center text-[10px] font-medium uppercase tracking-[0.2em]">
              <motion.span
                style={{ opacity: reducedMotion ? 0 : apartOpacity }}
                className="absolute inset-0 text-muted-brown"
              >
                Scroll to bring closer
              </motion.span>
              <motion.span
                style={{ opacity: reducedMotion ? 1 : mergedOpacity }}
                className="absolute inset-0 font-semibold text-[#C91670]"
              >
                One shared world
              </motion.span>
            </div>

            <div className="space-y-0.5 text-right">
              <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
                {now ? getDayPeriodInZone(preset.b.tz, now) : "Local time"}
              </p>
              <AnimatePresence mode="wait">
                <motion.p
                  key={preset.b.name}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="font-display text-2xl sm:text-3xl font-semibold text-espresso"
                >
                  {preset.b.name}
                </motion.p>
              </AnimatePresence>
              <p className="font-display text-2xl sm:text-3xl text-taupe tabular-nums">
                {now ? formatTimeInZone(preset.b.tz, now) : "—"}
              </p>
            </div>
          </div>

          {/* 3D Perspective Stage */}
          <div
            className="relative mx-auto w-full max-w-4xl overflow-hidden py-6 sm:py-8"
            style={{ perspective: "1200px" }}
          >
            {/* Soft raspberry-pink merge bloom at center */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: reducedMotion ? 0.55 : mergeGlowOpacity,
                scale: reducedMotion ? 1 : mergeGlowScale,
                background:
                  "radial-gradient(circle, rgba(201,22,112,0.28) 0%, rgba(233,138,184,0.16) 42%, transparent 72%)",
              }}
              className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-56 w-56 sm:h-72 sm:w-72 -translate-x-1/2 -translate-y-1/2 rounded-full"
            />

            {/* Traveling light wave across merged city */}
            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                style={{
                  x: waveX,
                  opacity: waveOpacity,
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(245,213,229,0.55) 45%, rgba(201,22,112,0.22) 55%, transparent 100%)",
                }}
                className="pointer-events-none absolute inset-y-0 left-0 right-0 z-20"
              />
            )}

            {/* Delicate #C91670 hearts & sparkles emerging at the merge point */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: reducedMotion ? 0.85 : heartsOpacity,
                y: reducedMotion ? 0 : heartsY,
              }}
              className="pointer-events-none absolute left-1/2 top-4 sm:top-6 z-20 -translate-x-1/2 flex items-center gap-5"
            >
              <svg width="10" height="10" viewBox="0 0 16 16" fill="#E98AB8">
                <path d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8L8 0z" />
              </svg>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#C91670">
                <path d="M12 20.6l-1.3-1.2C5.2 14.5 2 11.6 2 8.1 2 5.3 4.2 3.2 7 3.2c1.6 0 3.2.8 4.1 2l.9 1.1.9-1.1c.9-1.2 2.5-2 4.1-2 2.8 0 5 2.1 5 4.9 0 3.5-3.2 6.4-8.7 11.3L12 20.6z" />
              </svg>
              <svg width="11" height="11" viewBox="0 0 16 16" fill="#C91670">
                <path d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8L8 0z" />
              </svg>
            </motion.div>

            {/* Connecting pink hairline drawing between the two cities */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: reducedMotion ? 0.35 : lineOpacity,
                scaleX: reducedMotion ? 1 : lineScaleX,
              }}
              className="pointer-events-none absolute left-1/2 top-[62%] z-10 h-[2px] w-48 sm:w-72 -translate-x-1/2 origin-center rounded-full bg-gradient-to-r from-transparent via-[#C91670] to-transparent"
            />

            {/* Two City Landscapes sliding seamlessly together into one skyline */}
            <div className="relative z-10 flex items-end justify-center w-full">
              <motion.div
                style={{
                  x: reducedMotion ? 0 : leftX,
                  rotateY: reducedMotion ? 0 : leftRotateY,
                  scale: reducedMotion ? 1 : cityScale,
                  transformOrigin: "right center",
                  willChange: "transform",
                }}
                className="w-1/2 max-w-[340px]"
              >
                <LeftCitySvg />
              </motion.div>

              <motion.div
                style={{
                  x: reducedMotion ? 0 : rightX,
                  rotateY: reducedMotion ? 0 : rightRotateY,
                  scale: reducedMotion ? 1 : cityScale,
                  transformOrigin: "left center",
                  willChange: "transform",
                }}
                className="w-1/2 max-w-[340px]"
              >
                <RightCitySvg />
              </motion.div>
            </div>
          </div>

          <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-muted-brown">
            Live IANA clocks · Shared link
          </p>
        </div>
      </div>
    </section>
  );
}
