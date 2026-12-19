"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const PIP_LAYOUTS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[26, 26], [74, 74]],
  3: [[26, 26], [50, 50], [74, 74]],
  4: [[26, 26], [74, 26], [26, 74], [74, 74]],
  5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[26, 22], [74, 22], [26, 50], [74, 50], [26, 78], [74, 78]],
};

function DiceFace({ value, accentColor }: { value: number; accentColor: string }) {
  const pips = PIP_LAYOUTS[value] ?? PIP_LAYOUTS[1];
  return (
    <div className="relative h-full w-full rounded-[14px] border border-[#D8C5B3] bg-[#FFFDF9] shadow-[inset_0_2px_6px_rgba(48,40,35,0.08)]">
      {pips.map(([cx, cy], idx) => (
        <span
          key={idx}
          className="absolute h-2.5 w-2.5 sm:h-3 sm:w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            left: `${cx}%`,
            top: `${cy}%`,
            backgroundColor: value === 1 || value === 6 ? accentColor : "#302823",
          }}
        />
      ))}
    </div>
  );
}

const FACE_ROTATIONS: Record<number, { rotateX: number; rotateY: number }> = {
  1: { rotateX: 0, rotateY: 0 },
  2: { rotateX: -90, rotateY: 0 },
  3: { rotateX: 0, rotateY: -90 },
  4: { rotateX: 0, rotateY: 90 },
  5: { rotateX: 90, rotateY: 0 },
  6: { rotateX: 0, rotateY: 180 },
};

function playDiceSound(muted: boolean) {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    [220, 310, 420].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.055);
      gain.gain.setValueAtTime(0.06, ctx.currentTime + i * 0.055);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.055 + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.055);
      osc.stop(ctx.currentTime + i * 0.055 + 0.1);
    });
  } catch {
    // ignore audio errors
  }
}

export function LudoDice({
  value,
  rolling,
  disabled,
  accentColor = "#C91670",
  muted = false,
  onRoll,
}: {
  value: number | null;
  rolling: boolean;
  disabled: boolean;
  accentColor?: string;
  muted?: boolean;
  onRoll: () => void;
}) {
  const [spinCount, setSpinCount] = useState(0);
  const shown = value ?? 6;
  const targetRot = FACE_ROTATIONS[shown] ?? FACE_ROTATIONS[1];

  useEffect(() => {
    if (rolling) {
      setSpinCount((c) => c + 1);
      playDiceSound(muted);
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate(18);
        } catch {
          // ignore
        }
      }
    }
  }, [rolling, muted]);

  const half = 34; // 68px cube

  return (
    <button
      type="button"
      onClick={onRoll}
      disabled={disabled || rolling}
      aria-label={rolling ? "Rolling dice" : `Roll dice. Current value ${shown}`}
      className={cn(
        "group relative flex h-24 w-24 items-center justify-center rounded-3xl border transition-all select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C91670]",
        disabled || rolling
          ? "cursor-not-allowed border-sand bg-ivory-deep/70 opacity-75"
          : "cursor-pointer border-[#C91670]/45 bg-pure-white shadow-[0_14px_30px_-14px_rgba(201,22,112,0.5)] hover:-translate-y-0.5 hover:border-[#C91670] active:scale-95"
      )}
      style={{ perspective: "420px" }}
    >
      <motion.div
        animate={{
          rotateX: rolling ? spinCount * 360 + 270 : spinCount * 360 + targetRot.rotateX,
          rotateY: rolling ? spinCount * 360 + 420 : spinCount * 360 + targetRot.rotateY,
          scale: rolling ? 1.08 : 1,
        }}
        transition={{
          duration: rolling ? 0.45 : 0.55,
          ease: rolling ? "linear" : [0.22, 1, 0.36, 1],
        }}
        className="relative h-[68px] w-[68px]"
        style={{ transformStyle: "preserve-3d" }}
      >
        <div className="absolute inset-0" style={{ transform: `translateZ(${half}px)` }}>
          <DiceFace value={1} accentColor={accentColor} />
        </div>
        <div className="absolute inset-0" style={{ transform: `rotateY(180deg) translateZ(${half}px)` }}>
          <DiceFace value={6} accentColor={accentColor} />
        </div>
        <div className="absolute inset-0" style={{ transform: `rotateY(90deg) translateZ(${half}px)` }}>
          <DiceFace value={3} accentColor={accentColor} />
        </div>
        <div className="absolute inset-0" style={{ transform: `rotateY(-90deg) translateZ(${half}px)` }}>
          <DiceFace value={4} accentColor={accentColor} />
        </div>
        <div className="absolute inset-0" style={{ transform: `rotateX(90deg) translateZ(${half}px)` }}>
          <DiceFace value={2} accentColor={accentColor} />
        </div>
        <div className="absolute inset-0" style={{ transform: `rotateX(-90deg) translateZ(${half}px)` }}>
          <DiceFace value={5} accentColor={accentColor} />
        </div>
      </motion.div>
    </button>
  );
}
