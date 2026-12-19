"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, RotateCw } from "lucide-react";
import { DATE_WHEEL_OPTIONS } from "@/data/catalog";
import { cn } from "@/lib/utils";

type Vibe = keyof typeof DATE_WHEEL_OPTIONS;

const SLICE_COLORS = ["#F28B82", "#35233F", "#C9B8F2", "#E06E64", "#202033", "#9F87DF"];

export function DateWheelGame() {
  const [vibe, setVibe] = useState<Vibe>("cozy");
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{ label: string; tip: string } | null>(null);

  const items = DATE_WHEEL_OPTIONS[vibe];
  const sliceAngle = 360 / items.length;

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    const chosenIdx = Math.floor(Math.random() * items.length);
    const extraSpins = 5 * 360;
    // Align pointer at top (0 deg) with the middle of chosenIdx slice
    const targetMod = 360 - (chosenIdx * sliceAngle + sliceAngle / 2);
    const currentMod = rotation % 360;
    const delta = extraSpins + ((targetMod - currentMod + 360) % 360);
    setRotation((r) => r + delta);

    window.setTimeout(() => {
      setResult(items[chosenIdx]);
      setSpinning(false);
    }, 3200);
  };

  const changeVibe = (next: Vibe) => {
    if (spinning) return;
    setVibe(next);
    setResult(null);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {(["cozy", "playful", "deep"] as Vibe[]).map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => changeVibe(v)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold capitalize border transition",
              vibe === v
                ? "bg-plum text-ivory border-plum"
                : "bg-white text-muted border-border-warm hover:text-plum"
            )}
          >
            {v} night
          </button>
        ))}
      </div>

      <div className="flex flex-col items-center gap-6">
        <div className="relative h-72 w-72 sm:h-80 sm:w-80">
          {/* Pointer triangle */}
          <div
            aria-hidden="true"
            className="absolute -top-3 left-1/2 z-20 -translate-x-1/2 h-0 w-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-plum drop-shadow"
          />

          <motion.svg
            viewBox="0 0 200 200"
            animate={{ rotate: rotation }}
            transition={{ duration: 3.1, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full drop-shadow-xl"
          >
            {items.map((item, idx) => {
              const startAngle = (idx * sliceAngle - 90) * (Math.PI / 180);
              const endAngle = ((idx + 1) * sliceAngle - 90) * (Math.PI / 180);
              const x1 = 100 + 96 * Math.cos(startAngle);
              const y1 = 100 + 96 * Math.sin(startAngle);
              const x2 = 100 + 96 * Math.cos(endAngle);
              const y2 = 100 + 96 * Math.sin(endAngle);

              const midAngle = idx * sliceAngle + sliceAngle / 2 - 90;
              const rad = midAngle * (Math.PI / 180);
              const tx = 100 + 60 * Math.cos(rad);
              const ty = 100 + 60 * Math.sin(rad);

              return (
                <g key={item.label}>
                  <path
                    d={`M 100 100 L ${x1} ${y1} A 96 96 0 0 1 ${x2} ${y2} Z`}
                    fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                    stroke="#FAF7F2"
                    strokeWidth="2"
                  />
                  <text
                    x={tx}
                    y={ty}
                    fill={idx === 2 ? "#202033" : "#FAF7F2"}
                    fontSize="8.5"
                    fontWeight="600"
                    textAnchor="middle"
                    dominantBaseline="middle"
                    transform={`rotate(${midAngle + 90}, ${tx}, ${ty})`}
                  >
                    {item.label.length > 14 ? `${item.label.slice(0, 12)}…` : item.label}
                  </text>
                </g>
              );
            })}
            <circle cx="100" cy="100" r="18" fill="#FAF7F2" stroke="#35233F" strokeWidth="3" />
            <circle cx="100" cy="100" r="5" fill="#F28B82" />
          </motion.svg>
        </div>

        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          className="inline-flex items-center gap-2 rounded-full bg-plum px-8 py-3.5 text-sm font-semibold text-ivory shadow-md transition hover:bg-midnight disabled:opacity-65"
        >
          <RotateCw className={cn("h-4 w-4 text-coral", spinning && "animate-spin")} />
          <span>{spinning ? "Spinning..." : result ? "Spin Again" : "Spin the Date Wheel"}</span>
        </button>

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md rounded-2xl border border-coral/35 bg-blush/60 p-5 text-center space-y-1.5"
          >
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-coral-deep">
              <Sparkles className="h-3.5 w-3.5" />
              Tonight&apos;s plan
            </p>
            <h3 className="font-display text-2xl font-medium text-plum">
              {result.label}
            </h3>
            <p className="text-sm text-muted">{result.tip}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
