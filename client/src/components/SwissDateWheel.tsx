"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, RotateCw, Volume2, VolumeX, X, Heart, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export interface WheelSlice {
  label: string;
  shortLabel: string;
  description: string;
  href: string;
  cta: string;
  fill: string;
  text: string;
}

const WHEEL_SLICES: WheelSlice[] = [
  {
    label: "Movie Night",
    shortLabel: "Movie Night",
    description: "Pick one short film, press play on 3, and rate the ending together.",
    href: "/virtual-date-ideas",
    cta: "Open Movie Guide",
    fill: "#302823",
    text: "#F7F3ED",
  },
  {
    label: "Ask Each Other",
    shortLabel: "Ask Each Other",
    description: "Swap answers secretly and reveal them side by side.",
    href: "/virtual-dates#question-of-the-day",
    cta: "Open Questions",
    fill: "#E9DED2",
    text: "#302823",
  },
  {
    label: "Play a Game",
    shortLabel: "Play a Game",
    description: "Jump straight into Ludo, Secret Word, or Dots and Boxes.",
    href: "/explore",
    cta: "Browse Games",
    fill: "#D8AAA5",
    text: "#302823",
  },
  {
    label: "Virtual Dinner",
    shortLabel: "Virtual Dinner",
    description: "Cook the same 20-minute recipe on video and plate it together.",
    href: "/virtual-date-ideas",
    cta: "See Date Ideas",
    fill: "#FFFFFF",
    text: "#302823",
  },
  {
    label: "Random Challenge",
    shortLabel: "Challenge",
    description: "Lighthearted Truth or Dare prompts built for video calls.",
    href: "/games/truth-or-dare",
    cta: "Start Truth or Dare",
    fill: "#D8D0DF",
    text: "#302823",
  },
  {
    label: "Memory Time",
    shortLabel: "Memory Time",
    description: "Snap a keepsake frame or add a note to your digital scrapbook.",
    href: "/memories#photobooth",
    cta: "Open Memories",
    fill: "#D8C5B3",
    text: "#302823",
  },
  {
    label: "Deep Conversation",
    shortLabel: "Deep Talk",
    description: "Skip small talk with honest questions designed for two.",
    href: "/games/would-you-rather",
    cta: "Would You Rather",
    fill: "#756356",
    text: "#F7F3ED",
  },
  {
    label: "Surprise Activity",
    shortLabel: "Surprise",
    description: "Sketch each other on the shared canvas in under two minutes.",
    href: "/memories#draw",
    cta: "Open Canvas",
    fill: "#AA9788",
    text: "#F7F3ED",
  },
];

function playSubtleChime(freq: number, duration = 0.08) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore audio errors if blocked
  }
}

const roundCoord = (value: number): number => Number(value.toFixed(3));

export function SwissDateWheel() {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [winner, setWinner] = useState<WheelSlice | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const count = WHEEL_SLICES.length;
  const sliceAngle = 360 / count;

  const spinWheel = () => {
    if (spinning) return;
    setModalOpen(false);
    setSpinning(true);

    if (soundOn) playSubtleChime(390, 0.09);

    // Unbiased cryptographically random winning slice
    let winningIndex = 0;
    if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
      const buf = new Uint32Array(1);
      crypto.getRandomValues(buf);
      winningIndex = buf[0] % count;
    } else {
      winningIndex = Math.floor(Math.random() * count);
    }
    const sliceCenterAngle = winningIndex * sliceAngle + sliceAngle / 2;
    const targetMod = (360 - sliceCenterAngle) % 360;
    const currentMod = ((rotation % 360) + 360) % 360;
    const fullTurns = 5 * 360;
    const delta = fullTurns + ((targetMod - currentMod + 360) % 360);

    setRotation((prev) => prev + delta);

    window.setTimeout(() => {
      const resolved = WHEEL_SLICES[winningIndex];
      setWinner(resolved);
      setSpinning(false);
      setModalOpen(true);
      if (soundOn) playSubtleChime(620, 0.22);
    }, 3900);
  };

  return (
    <div className="relative flex flex-col items-center gap-7">
      {/* Wheel Stage */}
      <div className="relative h-[300px] w-[300px] sm:h-[380px] sm:w-[380px] lg:h-[420px] lg:w-[420px]">
        {/* Layered outer 3D rim rings + soft glow when spinning/landed */}
        <div
          aria-hidden="true"
          className={cn(
            "absolute -inset-4 rounded-full border border-sand/60 transition-shadow duration-700",
            spinning || winner
              ? "shadow-[0_0_55px_-12px_rgba(201,22,112,0.34)]"
              : "shadow-[0_28px_60px_-34px_rgba(48,40,35,0.32)]"
          )}
        />
        <div
          aria-hidden="true"
          className="absolute -inset-2 rounded-full border-2 border-[#FFFDF9] bg-soft-nude/45 shadow-inner"
        />

        {/* Delicate floating mini hearts around the wheel */}
        <motion.span
          aria-hidden="true"
          animate={{ y: [0, -7, 0], opacity: [0.55, 0.95, 0.55] }}
          transition={{ duration: 4.2, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none hidden sm:flex absolute -left-7 top-[22%] text-[#C91670]"
        >
          <Heart className="h-4 w-4 fill-current" />
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={{ y: [0, -6, 0], opacity: [0.45, 0.9, 0.45] }}
          transition={{ duration: 3.6, delay: 0.9, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none hidden sm:flex absolute -right-6 top-[28%] text-[#E98AB8]"
        >
          <Sparkles className="h-4 w-4" />
        </motion.span>
        <motion.span
          aria-hidden="true"
          animate={{ y: [0, 6, 0], opacity: [0.4, 0.85, 0.4] }}
          transition={{ duration: 4.6, delay: 1.4, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none hidden sm:flex absolute -right-4 bottom-[18%] text-[#C91670]/75"
        >
          <Heart className="h-3.5 w-3.5 fill-current" />
        </motion.span>

        {/* Heart-detailed Top Pointer */}
        <div
          aria-hidden="true"
          className="absolute -top-6 left-1/2 z-20 -translate-x-1/2 flex flex-col items-center drop-shadow-sm"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#C91670] text-pure-white shadow-sm">
            <Heart className="h-2.5 w-2.5 fill-current" />
          </span>
          <span className="-mt-0.5 h-0 w-0 border-l-[8px] border-r-[8px] border-t-[16px] border-l-transparent border-r-transparent border-t-[#C91670]" />
        </div>

        {/* SVG Wheel */}
        <motion.svg
          viewBox="0 0 240 240"
          animate={{ rotate: rotation }}
          transition={{ duration: 3.85, ease: [0.12, 0.88, 0.16, 1] }}
          className="h-full w-full rounded-full shadow-float"
          role="img"
          aria-label="Spinning wheel with 8 date night activities"
        >
          {WHEEL_SLICES.map((slice, idx) => {
            const startRad = (idx * sliceAngle - 90) * (Math.PI / 180);
            const endRad = ((idx + 1) * sliceAngle - 90) * (Math.PI / 180);
            const x1 = roundCoord(120 + 116 * Math.cos(startRad));
            const y1 = roundCoord(120 + 116 * Math.sin(startRad));
            const x2 = roundCoord(120 + 116 * Math.cos(endRad));
            const y2 = roundCoord(120 + 116 * Math.sin(endRad));

            const midDeg = idx * sliceAngle + sliceAngle / 2 - 90;
            const midRad = midDeg * (Math.PI / 180);
            const tx = roundCoord(120 + 73 * Math.cos(midRad));
            const ty = roundCoord(120 + 73 * Math.sin(midRad));
            const labelRotation = roundCoord(midDeg + 90);

            return (
              <g key={slice.label}>
                <path
                  d={`M 120 120 L ${x1} ${y1} A 116 116 0 0 1 ${x2} ${y2} Z`}
                  fill={slice.fill}
                  stroke="#F7F3ED"
                  strokeWidth="1.5"
                />
                <text
                  x={tx}
                  y={ty}
                  fill={slice.text}
                  fontSize="7.2"
                  fontWeight="600"
                  letterSpacing="0.01em"
                  textAnchor="middle"
                  dominantBaseline="middle"
                  transform={`rotate(${labelRotation}, ${tx}, ${ty})`}
                >
                  {slice.shortLabel}
                </text>
              </g>
            );
          })}
          <circle cx="120" cy="120" r="32" fill="#F7F3ED" stroke="#302823" strokeWidth="1.5" />
        </motion.svg>

        {/* Center Spin Trigger Button */}
        <button
          type="button"
          onClick={spinWheel}
          disabled={spinning}
          aria-label="Spin the activity wheel"
          className="absolute top-1/2 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 flex h-[74px] w-[74px] sm:h-[82px] sm:w-[82px] items-center justify-center rounded-full bg-[#C91670] text-[11px] font-semibold uppercase tracking-[0.16em] text-pure-white shadow-[0_12px_28px_-10px_rgba(201,22,112,0.7)] transition-transform duration-200 hover:scale-105 hover:bg-[#A6115B] active:scale-95 disabled:opacity-80"
        >
          {spinning ? (
            <RotateCw className="h-4 w-4 animate-spin" />
          ) : (
            "Spin"
          )}
        </button>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={spinWheel}
          disabled={spinning}
          className="group inline-flex items-center gap-2 rounded-full bg-[#C91670] px-7 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-pure-white shadow-[0_12px_28px_-12px_rgba(201,22,112,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[#A6115B] hover:shadow-[0_16px_32px_-12px_rgba(201,22,112,0.85)] disabled:opacity-60 cursor-pointer"
        >
          <RotateCw className={cn("h-3.5 w-3.5 transition-transform duration-300", spinning ? "animate-spin" : "group-hover:rotate-90")} />
          <span>{spinning ? "Spinning" : winner ? "Spin Again" : "Spin the Wheel"}</span>
        </button>

        <button
          type="button"
          onClick={() => setSoundOn((s) => !s)}
          aria-pressed={soundOn}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full border px-4 py-3 text-[11px] font-medium uppercase tracking-[0.12em] transition",
            soundOn
              ? "border-[#29C8D6] bg-[#E9F9FB] text-[#1A97A3]"
              : "border-sand text-muted-brown hover:border-[#29C8D6] hover:text-[#1A97A3]"
          )}
        >
          {soundOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          <span>{soundOn ? "Sound On" : "Sound Off"}</span>
        </button>
      </div>

      {/* Result Modal */}
      <AnimatePresence>
        {modalOpen && winner && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 z-50 bg-espresso/45 backdrop-blur-xs"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="wheel-result-title"
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="fixed left-1/2 top-1/2 z-50 w-[92%] max-w-md -translate-x-1/2 -translate-y-1/2 border border-sand bg-warm-ivory p-8 shadow-float text-center space-y-5"
            >
              <button
                type="button"
                aria-label="Close result modal"
                onClick={() => setModalOpen(false)}
                className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-sand text-muted-brown hover:text-espresso"
              >
                <X className="h-4 w-4" />
              </button>

              <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-muted-brown">
                Tonight&apos;s pick
              </p>
              <h3
                id="wheel-result-title"
                className="font-display text-3xl sm:text-4xl font-semibold text-espresso"
              >
                {winner.label}
              </h3>
              <p className="text-sm text-muted-brown leading-relaxed">
                {winner.description}
              </p>

              <div className="pt-2 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
                <Link
                  href={winner.href}
                  onClick={() => setModalOpen(false)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#C91670] px-6 py-3 text-xs font-medium uppercase tracking-[0.12em] text-pure-white hover:bg-[#A6115B]"
                >
                  <span>{winner.cta}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={spinWheel}
                  className="rounded-full border border-espresso/25 px-5 py-3 text-xs font-medium uppercase tracking-[0.12em] text-espresso hover:bg-soft-nude"
                >
                  Spin Again
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
