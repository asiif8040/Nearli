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
import { CitySkylineSvg, type CityKey } from "./CitySkylines";

const CITY_PRESETS: Array<{
  id: string;
  label: string;
  a: { key: CityKey; name: string; tz: string };
  b: { key: CityKey; name: string; tz: string };
}> = [
  {
    id: "mumbai-london",
    label: "Mumbai / London",
    a: { key: "mumbai", name: "Mumbai", tz: "Asia/Kolkata" },
    b: { key: "london", name: "London", tz: "Europe/London" },
  },
  {
    id: "nyc-tokyo",
    label: "New York / Tokyo",
    a: { key: "new-york", name: "New York", tz: "America/New_York" },
    b: { key: "tokyo", name: "Tokyo", tz: "Asia/Tokyo" },
  },
  {
    id: "sf-berlin",
    label: "SF / Berlin",
    a: { key: "san-francisco", name: "San Francisco", tz: "America/Los_Angeles" },
    b: { key: "berlin", name: "Berlin", tz: "Europe/Berlin" },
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

  // Smooth scrub — strictly scroll-linked & 100% reversible
  const smooth = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 26,
    mass: 0.4,
  });

  // Cities start separated and merge seamlessly at 0px gap around progress 0.78
  const leftX = useTransform(smooth, [0, 0.78, 1], ["-26%", "0%", "0%"]);
  const rightX = useTransform(smooth, [0, 0.78, 1], ["26%", "0%", "0%"]);
  const leftRotateY = useTransform(smooth, [0, 0.75, 1], [12, 0, 0]);
  const rightRotateY = useTransform(smooth, [0, 0.75, 1], [-12, 0, 0]);
  const cityScale = useTransform(smooth, [0, 0.8, 1], [0.92, 1.02, 1.03]);

  // Connection line & travelling pink particle across the gap
  const lineOpacity = useTransform(smooth, [0.06, 0.28, 0.72, 0.9], [0.25, 1, 1, 0.22]);
  const lineScaleX = useTransform(smooth, [0.06, 0.65], [0.15, 1]);
  const particleX = useTransform(smooth, [0.08, 0.72], [-88, 88]);
  const particleOpacity = useTransform(smooth, [0.06, 0.25, 0.68, 0.82], [0, 1, 1, 0]);

  // Progress bar for scroll cue
  const scrollBarScaleX = useTransform(smooth, [0, 0.78], [0.08, 1]);

  // Raspberry-pink merge glow, tiny hearts, sparkles & sweeping light wave
  const mergeGlowOpacity = useTransform(smooth, [0.58, 0.82, 1], [0, 0.95, 0.78]);
  const mergeGlowScale = useTransform(smooth, [0.58, 0.88, 1], [0.5, 1.15, 1.25]);
  const heartsOpacity = useTransform(smooth, [0.64, 0.84, 1], [0, 1, 0.95]);
  const heartsY = useTransform(smooth, [0.64, 1], [22, -14]);
  const waveX = useTransform(smooth, [0.68, 1], ["-110%", "110%"]);
  const waveOpacity = useTransform(smooth, [0.68, 0.82, 0.98], [0, 0.5, 0]);

  // Status copy crossfade (no layout shift)
  const apartOpacity = useTransform(smooth, [0, 0.48, 0.68], [1, 1, 0]);
  const mergedOpacity = useTransform(smooth, [0.66, 0.82, 1], [0, 1, 1]);

  const preset = CITY_PRESETS.find((p) => p.id === presetId) ?? CITY_PRESETS[0];

  return (
    <section
      ref={sectionRef}
      className={cn(
        "relative border-b border-sand/60 bg-warm-ivory",
        !reducedMotion && "h-[240vh] lg:h-[265vh]"
      )}
    >
      <div
        className={cn(
          "mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 py-14 sm:py-20 lg:py-0",
          !reducedMotion &&
            "sticky top-0 flex min-h-screen flex-col justify-center overflow-hidden"
        )}
      >
        {/* Header Row */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-end mb-7 sm:mb-9">
          <div className="lg:col-span-7 space-y-3">
            <Eyebrow num="01" label="Connection" />
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold tracking-[-0.038em] leading-[1.01] text-espresso">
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
                  "rounded-full px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] transition-all border cursor-pointer",
                  presetId === item.id
                    ? "bg-[#C91670] text-pure-white border-[#C91670] shadow-sm"
                    : "bg-transparent text-muted-brown border-sand hover:border-[#C91670] hover:text-[#C91670]"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 3D Scroll-Driven Merge Stage */}
        <div className="relative border-t border-b border-sand/70 py-7 sm:py-10">
          {/* City Labels + Live Clocks */}
          <div className="mb-4 sm:mb-6 grid grid-cols-2 sm:grid-cols-3 items-start gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#C91670]" />
                <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
                  {now ? getDayPeriodInZone(preset.a.tz, now) : "Local time"}
                </p>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={preset.a.name}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="font-display text-xl sm:text-3xl font-semibold text-espresso"
                >
                  {preset.a.name}
                </motion.p>
              </AnimatePresence>
              <p className="font-display text-2xl sm:text-4xl font-light tracking-tight text-taupe tabular-nums">
                {now ? formatTimeInZone(preset.a.tz, now) : "—"}
              </p>
            </div>

            {/* Center Scroll Cue -> Final Connected Message */}
            <div className="hidden sm:flex flex-col items-center justify-center pt-2">
              <div className="relative h-10 w-64 text-center">
                <motion.div
                  style={{ opacity: reducedMotion ? 0 : apartOpacity }}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1.5"
                >
                  <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted-brown">
                    Scroll to bring closer
                  </span>
                  <div className="h-[2px] w-24 overflow-hidden rounded-full bg-sand/70">
                    <motion.div
                      style={{ scaleX: scrollBarScaleX }}
                      className="h-full w-full origin-left bg-[#C91670]"
                    />
                  </div>
                </motion.div>

                <motion.div
                  style={{ opacity: reducedMotion ? 1 : mergedOpacity }}
                  className="absolute inset-0 flex flex-col items-center justify-center"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
                    Connected
                  </span>
                  <span className="font-display text-sm font-medium text-espresso">
                    Different places. One shared moment.
                  </span>
                </motion.div>
              </div>
            </div>

            <div className="space-y-1 text-right">
              <div className="flex items-center justify-end gap-2">
                <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.18em] text-muted-brown">
                  {now ? getDayPeriodInZone(preset.b.tz, now) : "Local time"}
                </p>
                <span className="h-2 w-2 rounded-full bg-[#29C8D6]" />
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={preset.b.name}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="font-display text-xl sm:text-3xl font-semibold text-espresso"
                >
                  {preset.b.name}
                </motion.p>
              </AnimatePresence>
              <p className="font-display text-2xl sm:text-4xl font-light tracking-tight text-taupe tabular-nums">
                {now ? formatTimeInZone(preset.b.tz, now) : "—"}
              </p>
            </div>
          </div>

          {/* 3D Perspective Stage */}
          <div
            className="relative mx-auto w-full max-w-4xl overflow-hidden py-4 sm:py-6"
            style={{ perspective: "1300px" }}
          >
            {/* Soft raspberry-pink merge bloom at center */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: reducedMotion ? 0.55 : mergeGlowOpacity,
                scale: reducedMotion ? 1 : mergeGlowScale,
                background:
                  "radial-gradient(circle, rgba(201,22,112,0.24) 0%, rgba(233,138,184,0.14) 44%, transparent 72%)",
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
                    "linear-gradient(90deg, transparent 0%, rgba(245,213,229,0.5) 45%, rgba(201,22,112,0.2) 55%, transparent 100%)",
                }}
                className="pointer-events-none absolute inset-y-0 left-0 right-0 z-20"
              />
            )}

            {/* Delicate #C91670 heart & sparkles emerging at the merge point */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: reducedMotion ? 0.85 : heartsOpacity,
                y: reducedMotion ? 0 : heartsY,
              }}
              className="pointer-events-none absolute left-1/2 top-3 sm:top-5 z-20 -translate-x-1/2 flex items-center gap-5"
            >
              <svg width="10" height="10" viewBox="0 0 16 16" fill="#29C8D6">
                <path d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8L8 0z" />
              </svg>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="#C91670">
                <path d="M12 20.6l-1.3-1.2C5.2 14.5 2 11.6 2 8.1 2 5.3 4.2 3.2 7 3.2c1.6 0 3.2.8 4.1 2l.9 1.1.9-1.1c.9-1.2 2.5-2 4.1-2 2.8 0 5 2.1 5 4.9 0 3.5-3.2 6.4-8.7 11.3L12 20.6z" />
              </svg>
              <svg width="11" height="11" viewBox="0 0 16 16" fill="#C91670">
                <path d="M8 0l1.8 6.2L16 8l-6.2 1.8L8 16l-1.8-6.2L0 8l6.2-1.8L8 0z" />
              </svg>
            </motion.div>

            {/* Connecting pink hairline + travelling particle between the two cities */}
            <motion.div
              aria-hidden="true"
              style={{
                opacity: reducedMotion ? 0.35 : lineOpacity,
                scaleX: reducedMotion ? 1 : lineScaleX,
              }}
              className="pointer-events-none absolute left-1/2 top-[60%] z-10 h-[2px] w-44 sm:w-72 -translate-x-1/2 origin-center rounded-full bg-gradient-to-r from-[#C91670] via-[#E98AB8] to-[#29C8D6]"
            />

            {!reducedMotion && (
              <motion.div
                aria-hidden="true"
                style={{
                  x: particleX,
                  opacity: particleOpacity,
                }}
                className="pointer-events-none absolute left-1/2 top-[60%] z-20 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C91670] shadow-[0_0_10px_rgba(201,22,112,0.65)]"
              />
            )}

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
                className="w-1/2 max-w-[360px]"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={preset.a.key}
                    initial={{ opacity: 0.4, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0.4, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    <CitySkylineSvg
                      city={preset.a.key}
                      side="left"
                      reducedMotion={reducedMotion}
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              <motion.div
                style={{
                  x: reducedMotion ? 0 : rightX,
                  rotateY: reducedMotion ? 0 : rightRotateY,
                  scale: reducedMotion ? 1 : cityScale,
                  transformOrigin: "left center",
                  willChange: "transform",
                }}
                className="w-1/2 max-w-[360px]"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={preset.b.key}
                    initial={{ opacity: 0.4, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0.4, y: -6 }}
                    transition={{ duration: 0.25 }}
                  >
                    <CitySkylineSvg
                      city={preset.b.key}
                      side="right"
                      reducedMotion={reducedMotion}
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>
          </div>

          {/* Mobile connected state indicator */}
          <div className="mt-2 sm:hidden relative h-6 text-center">
            <motion.span
              style={{ opacity: reducedMotion ? 0 : apartOpacity }}
              className="absolute inset-0 text-[10px] font-medium uppercase tracking-[0.2em] text-muted-brown"
            >
              Scroll to bring closer
            </motion.span>
            <motion.span
              style={{ opacity: reducedMotion ? 1 : mergedOpacity }}
              className="absolute inset-0 text-[11px] font-medium text-[#C91670]"
            >
              Different places. One shared moment.
            </motion.span>
          </div>

          <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-muted-brown">
            Live IANA clocks · Shared link
          </p>
        </div>
      </div>
    </section>
  );
}
