"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

function Eyebrow({ num, label }: { num: string; label: string }) {
  return (
    <div className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
      <span className="font-mono font-semibold text-[#C91670]">{num}</span>
      <span className="h-[1px] w-6 bg-[#C91670]/45" />
      <span>{label}</span>
    </div>
  );
}

function StepOneIllustration({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 220 130"
      fill="none"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      {/* Soft warm backdrop */}
      <rect x="26" y="18" width="168" height="94" rx="14" fill="#FBF7F2" />

      {/* Self-drawing room outline */}
      <motion.rect
        x="26"
        y="18"
        width="168"
        height="94"
        rx="14"
        stroke={active ? "#C91670" : "#D8C5B3"}
        strokeWidth="1.5"
        initial={false}
        animate={{
          pathLength: active ? 1 : 0.45,
          stroke: active ? "#C91670" : "#D8C5B3",
        }}
        transition={{ duration: reducedMotion ? 0 : 0.7, ease: "easeOut" }}
      />

      {/* Room header bar */}
      <line x1="26" y1="38" x2="194" y2="38" stroke="#E9DED2" strokeWidth="1" />
      <circle cx="40" cy="28" r="2.5" fill="#C91670" opacity={active ? 1 : 0.45} />
      <circle cx="49" cy="28" r="2.5" fill="#D8C5B3" />

      {/* Two silhouettes entering the private room */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { x: active ? 4 : -4, opacity: active ? 1 : 0.65 }
        }
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <circle cx="78" cy="64" r="8" fill="#302823" opacity="0.88" />
        <path
          d="M63 98 C63 82, 70 74, 78 74 C86 74, 93 82, 93 98 Z"
          fill="#AA9788"
        />
      </motion.g>

      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { x: active ? -4 : 4, opacity: active ? 1 : 0.65 }
        }
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <circle cx="142" cy="64" r="8" fill="#302823" opacity="0.88" />
        <path
          d="M127 98 C127 82, 134 74, 142 74 C150 74, 157 82, 157 98 Z"
          fill="#C9B3A0"
        />
      </motion.g>

      {/* Connecting pink line & center point */}
      <motion.line
        x1="92"
        y1="66"
        x2="128"
        y2="66"
        stroke="#C91670"
        strokeWidth="1.4"
        strokeDasharray="3 3"
        animate={{ opacity: active ? 0.9 : 0.2 }}
        transition={{ duration: 0.4 }}
      />
      <motion.circle
        cx="110"
        cy="66"
        r="4"
        fill="#C91670"
        animate={reducedMotion ? undefined : { scale: active ? 1.15 : 0.7, opacity: active ? 1 : 0.3 }}
        transition={{ duration: 0.4 }}
        style={{ transformOrigin: "110px 66px" }}
      />
    </svg>
  );
}

function StepTwoIllustration({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 220 130"
      fill="none"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      {/* Invitation link pill */}
      <motion.g
        animate={reducedMotion ? undefined : { y: active ? -2 : 2 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <rect
          x="52"
          y="20"
          width="116"
          height="28"
          rx="14"
          fill="#FFFFFF"
          stroke={active ? "#C91670" : "#D8C5B3"}
          strokeWidth="1.3"
        />
        <circle cx="68" cy="34" r="4" fill="#C91670" opacity={active ? 1 : 0.4} />
        <rect x="78" y="31.5" width="72" height="5" rx="2.5" fill="#E9DED2" />
      </motion.g>

      {/* Owner & Partner profile indicators */}
      <circle cx="62" cy="84" r="16" fill="#F5D5E5" stroke="#C91670" strokeWidth="1.4" />
      <circle cx="62" cy="80" r="5" fill="#302823" opacity="0.85" />
      <path d="M53 93 C53 87, 57 84, 62 84 C67 84, 71 87, 71 93 Z" fill="#C91670" opacity="0.7" />

      <motion.g
        animate={{ opacity: active ? 1 : 0.45 }}
        transition={{ duration: 0.45 }}
      >
        <circle
          cx="158"
          cy="84"
          r="16"
          fill={active ? "#E9F2F0" : "#F7F3ED"}
          stroke={active ? "#3A7D74" : "#D8C5B3"}
          strokeWidth="1.4"
        />
        <circle cx="158" cy="80" r="5" fill="#302823" opacity="0.85" />
        <path
          d="M149 93 C149 87, 153 84, 158 84 C163 84, 167 87, 167 93 Z"
          fill={active ? "#3A7D74" : "#AA9788"}
          opacity="0.75"
        />
      </motion.g>

      {/* Travelling invitation arc from Owner -> Partner */}
      <motion.path
        d="M82 84 Q110 62 138 84"
        stroke="#C91670"
        strokeWidth="1.6"
        strokeLinecap="round"
        initial={false}
        animate={{ pathLength: active ? 1 : 0.25, opacity: active ? 0.95 : 0.3 }}
        transition={{ duration: reducedMotion ? 0 : 0.65, ease: "easeOut" }}
      />
      <motion.circle
        cx={active ? 136 : 84}
        cy="82"
        r="3.2"
        fill="#C91670"
        animate={{ cx: active ? 136 : 84, opacity: active ? 1 : 0.35 }}
        transition={{ duration: reducedMotion ? 0 : 0.65, ease: "easeOut" }}
      />

      {/* 2/2 cap pill */}
      <rect x="94" y="100" width="32" height="14" rx="7" fill="#F5D5E5" opacity="0.75" />
      <circle cx="105" cy="107" r="2" fill="#C91670" />
      <circle cx="115" cy="107" r="2" fill={active ? "#C91670" : "#D8C5B3"} />
    </svg>
  );
}

function StepThreeIllustration({
  active,
  reducedMotion,
}: {
  active: boolean;
  reducedMotion: boolean;
}) {
  return (
    <svg
      viewBox="0 0 220 130"
      fill="none"
      className="w-full h-auto overflow-visible"
      aria-hidden="true"
    >
      {/* Polaroid memory card */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { rotate: active ? -6 : -2, y: active ? -2 : 2 }
        }
        transition={{ duration: 0.5, ease: "easeOut" }}
        style={{ transformOrigin: "74px 66px" }}
      >
        <rect
          x="44"
          y="30"
          width="58"
          height="68"
          rx="6"
          fill="#FFFFFF"
          stroke="#D8C5B3"
          strokeWidth="1.3"
        />
        <rect x="50" y="36" width="46" height="40" rx="3" fill="#F5D5E5" opacity="0.65" />
        <path
          d="M73 63l-0.8-0.7C68.5 59.1 66.2 57 66.2 54.4c0-2 1.5-3.4 3.4-3.4 1.1 0 2.1.5 2.8 1.4l.6.8.6-.8c.7-.9 1.7-1.4 2.8-1.4 1.9 0 3.4 1.4 3.4 3.4 0 2.6-2.3 4.7-6 7.9l-.8.7z"
          fill="#C91670"
        />
        <rect x="54" y="84" width="28" height="4" rx="2" fill="#E9DED2" />
      </motion.g>

      {/* Playful game die / wheel motif */}
      <motion.g
        animate={
          reducedMotion
            ? undefined
            : { rotate: active ? 8 : 2, y: active ? -3 : 2 }
        }
        transition={{ duration: 0.55, ease: "easeOut" }}
        style={{ transformOrigin: "148px 52px" }}
      >
        <rect
          x="128"
          y="26"
          width="42"
          height="42"
          rx="9"
          fill="#FBF7F2"
          stroke={active ? "#C91670" : "#D8C5B3"}
          strokeWidth="1.3"
        />
        <circle cx="140" cy="38" r="2.6" fill="#302823" opacity="0.8" />
        <circle cx="158" cy="56" r="2.6" fill="#302823" opacity="0.8" />
        <circle cx="149" cy="47" r="3" fill="#C91670" />
      </motion.g>

      {/* Tiny collaborative sketch card */}
      <motion.g
        animate={reducedMotion ? undefined : { y: active ? -1 : 3 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <rect
          x="114"
          y="74"
          width="66"
          height="36"
          rx="8"
          fill="#FFFFFF"
          stroke="#D8C5B3"
          strokeWidth="1.2"
        />
        <path
          d="M124 94 Q138 82 148 92 T170 88"
          stroke="#C91670"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </motion.g>
    </svg>
  );
}

const STEPS = [
  {
    num: "01",
    title: "Create a room",
    desc: "Pick Couple or Friends Mode. No sign-up.",
    threshold: 0.15,
  },
  {
    num: "02",
    title: "Send the link",
    desc: "Strictly capped at two participants.",
    threshold: 0.48,
  },
  {
    num: "03",
    title: "Make it yours",
    desc: "Play, spin, sketch, and save memories.",
    threshold: 0.8,
  },
];

export function HowItWorksShowcase() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeStep, setActiveStep] = useState<number>(prefersReducedMotion ? 2 : 0);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 78%", "end 68%"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.4,
  });

  const lineScaleX = useTransform(smooth, [0.05, 0.9], [0, 1]);
  const lineScaleY = useTransform(smooth, [0.05, 0.9], [0, 1]);
  const particleLeft = useTransform(smooth, [0.05, 0.9], ["16%", "84%"]);
  const particleOpacity = useTransform(smooth, [0.02, 0.12, 0.88, 0.98], [0, 1, 1, 0.35]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setActiveStep(2);
      return;
    }
    const unsub = smooth.on("change", (v) => {
      if (v >= 0.72) setActiveStep(2);
      else if (v >= 0.38) setActiveStep(1);
      else setActiveStep(0);
    });
    return () => unsub();
  }, [smooth, prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      className="py-20 sm:py-28 border-b border-sand/60 bg-gradient-to-b from-[#FFFFFF] via-[#FBF8F4] to-[#F3EBE2] overflow-hidden"
    >
      <div className="mx-auto max-w-[1400px] px-5 sm:px-8 lg:px-12 space-y-12 sm:space-y-16">
        <div className="space-y-4">
          <Eyebrow num="07" label="How It Works" />
          <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-[-0.038em] leading-[1.02] text-espresso">
            Three quiet steps.
          </h2>
        </div>

        <div className="relative">
          {/* Desktop Horizontal Connected Journey Path (01 -> 02 -> 03) */}
          <div className="hidden md:block relative h-6 mb-8">
            {/* Base inactive track */}
            <div className="absolute left-[16%] right-[16%] top-1/2 h-[2px] -translate-y-1/2 rounded-full bg-sand/75" />
            {/* Active #C91670 progress path */}
            <motion.div
              style={{ scaleX: prefersReducedMotion ? 1 : lineScaleX }}
              className="absolute left-[16%] right-[16%] top-1/2 h-[2px] -translate-y-1/2 origin-left rounded-full bg-[#C91670]"
            />
            {/* Travelling pink particle */}
            {!prefersReducedMotion && (
              <motion.div
                style={{ left: particleLeft, opacity: particleOpacity }}
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C91670] shadow-[0_0_12px_rgba(201,22,112,0.65)]"
              />
            )}
            {/* Step node indicators */}
            {["16%", "50%", "84%"].map((pos, idx) => {
              const isReached = activeStep >= idx;
              return (
                <div
                  key={pos}
                  style={{ left: pos }}
                  className={cn(
                    "absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-colors duration-300",
                    isReached
                      ? "border-[#C91670] bg-[#FFFFFF]"
                      : "border-sand bg-[#FFFFFF]"
                  )}
                />
              );
            })}
          </div>

          {/* Mobile Vertical Progress Path */}
          <div className="md:hidden absolute left-3 top-6 bottom-6 w-[2px] bg-sand/75">
            <motion.div
              style={{ scaleY: prefersReducedMotion ? 1 : lineScaleY }}
              className="h-full w-full origin-top bg-[#C91670]"
            />
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-7">
            {STEPS.map((s, idx) => {
              const isReached = activeStep >= idx;
              return (
                <motion.div
                  key={s.num}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.55, delay: idx * 0.1 }}
                  className={cn(
                    "group relative ml-8 md:ml-0 rounded-[24px] border bg-pure-white/90 p-6 sm:p-7 transition-all duration-300 hover:-translate-y-1 hover:shadow-soft",
                    isReached
                      ? "border-[#C91670]/35 shadow-[0_8px_28px_rgba(48,40,35,0.04)]"
                      : "border-sand/80"
                  )}
                >
                  {/* Mobile timeline node */}
                  <span
                    className={cn(
                      "md:hidden absolute -left-[27px] top-8 h-3 w-3 rounded-full border-2 transition-colors duration-300",
                      isReached
                        ? "border-[#C91670] bg-[#FFFFFF]"
                        : "border-sand bg-[#FFFFFF]"
                    )}
                  />

                  <div className="mb-5">
                    {idx === 0 && (
                      <StepOneIllustration
                        active={isReached}
                        reducedMotion={prefersReducedMotion}
                      />
                    )}
                    {idx === 1 && (
                      <StepTwoIllustration
                        active={isReached}
                        reducedMotion={prefersReducedMotion}
                      />
                    )}
                    {idx === 2 && (
                      <StepThreeIllustration
                        active={isReached}
                        reducedMotion={prefersReducedMotion}
                      />
                    )}
                  </div>

                  <div className="space-y-2">
                    <span
                      className={cn(
                        "font-mono text-xs font-semibold tracking-[0.18em] transition-colors duration-300",
                        isReached ? "text-[#C91670]" : "text-taupe"
                      )}
                    >
                      {s.num}
                    </span>
                    <h3 className="font-display text-2xl sm:text-[1.75rem] font-semibold tracking-[-0.025em] text-espresso">
                      {s.title}
                    </h3>
                    <p className="text-sm text-muted-brown leading-relaxed">
                      {s.desc}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
