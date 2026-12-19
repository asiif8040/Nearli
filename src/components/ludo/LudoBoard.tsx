"use client";

import React from "react";
import { motion } from "framer-motion";
import { Star } from "lucide-react";
import {
  COLOR_ORDER,
  LUDO_COLORS,
  STAR_INDICES,
  TRACK_COORDS,
  getTokenCoord,
  type LudoColor,
  type LudoGameState,
} from "@/lib/ludoEngine";
import { cn } from "@/lib/utils";

const CELL_PCT = 100 / 15;

export function LudoBoard({
  state,
  canInteractSlot,
  onSelectToken,
  animatingOverride,
  hoppingKey,
  hopBurst,
  celebratingKey,
}: {
  state: LudoGameState;
  canInteractSlot: 0 | 1 | null;
  onSelectToken: (slot: 0 | 1, tokenIndex: number) => void;
  animatingOverride?: { slot: 0 | 1; tokenIndex: number; step: number } | null;
  hoppingKey?: string | null;
  hopBurst?: "hop" | "land" | "capture" | "home" | null;
  celebratingKey?: string | null;
}) {
  // Group tokens occupying the exact same [col, row] so they fan out cleanly
  const tokenEntries: {
    slot: 0 | 1;
    tokenIndex: number;
    color: LudoColor;
    step: number;
    col: number;
    row: number;
    eligible: boolean;
    stackKey: string;
    key: string;
  }[] = [];

  for (const player of state.players) {
    if (!player.color) continue;
    player.tokens.forEach((rawStep, tokenIndex) => {
      const step =
        animatingOverride &&
        animatingOverride.slot === player.slot &&
        animatingOverride.tokenIndex === tokenIndex
          ? animatingOverride.step
          : rawStep;
      const [col, row] = getTokenCoord(player.color!, step, tokenIndex);
      const eligible =
        state.phase === "playing" &&
        state.hasRolled &&
        state.activeSlot === player.slot &&
        canInteractSlot === player.slot &&
        state.legalTokens.includes(tokenIndex) &&
        !hoppingKey;
      tokenEntries.push({
        slot: player.slot,
        tokenIndex,
        color: player.color!,
        step,
        col,
        row,
        eligible,
        stackKey: `${Math.round(col * 10)}-${Math.round(row * 10)}`,
        key: `${player.slot}-${tokenIndex}`,
      });
    });
  }

  const stackMap = new Map<string, number>();
  const stackIndexMap = new Map<string, number>();
  for (const entry of tokenEntries) {
    stackMap.set(entry.stackKey, (stackMap.get(entry.stackKey) ?? 0) + 1);
  }

  // Track start square colours
  const startColors = new Map<number, LudoColor>();
  COLOR_ORDER.forEach((c) => startColors.set(LUDO_COLORS[c].startIndex, c));

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[540px] select-none overflow-hidden rounded-2xl border-[3px] border-espresso bg-[#FFFDF9] shadow-[0_22px_55px_-26px_rgba(48,40,35,0.45)]">
      {/* 1. Four Classic Coloured Home Yards (6x6 each) */}
      {COLOR_ORDER.map((c) => {
        const meta = LUDO_COLORS[c];
        return (
          <div
            key={c}
            style={{
              left: `${meta.yardRect.col * CELL_PCT}%`,
              top: `${meta.yardRect.row * CELL_PCT}%`,
              width: `${6 * CELL_PCT}%`,
              height: `${6 * CELL_PCT}%`,
              backgroundColor: meta.fill,
            }}
            className="absolute border border-espresso/25 p-[8%]"
          >
            <div className="grid h-full w-full grid-cols-2 grid-rows-2 place-items-center rounded-xl bg-[#FFFDF9] p-2 shadow-inner">
              {[0, 1, 2, 3].map((dock) => (
                <span
                  key={dock}
                  className="h-[62%] w-[62%] rounded-full border-2"
                  style={{
                    borderColor: meta.fill,
                    backgroundColor: meta.light,
                  }}
                />
              ))}
            </div>
          </div>
        );
      })}

      {/* 2. Home Lanes (5 coloured squares per colour) */}
      {COLOR_ORDER.map((c) => {
        const meta = LUDO_COLORS[c];
        return meta.homeCoords.map(([col, row], i) => (
          <div
            key={`${c}-home-${i}`}
            style={{
              left: `${col * CELL_PCT}%`,
              top: `${row * CELL_PCT}%`,
              width: `${CELL_PCT}%`,
              height: `${CELL_PCT}%`,
              backgroundColor: meta.fill,
            }}
            className="absolute border border-[#FFFDF9]/80"
          />
        ));
      })}

      {/* 3. Outer 52-Square Cross Track */}
      {TRACK_COORDS.map(([col, row], idx) => {
        const startColor = startColors.get(idx);
        const isStar = STAR_INDICES.has(idx);
        return (
          <div
            key={`track-${idx}`}
            style={{
              left: `${col * CELL_PCT}%`,
              top: `${row * CELL_PCT}%`,
              width: `${CELL_PCT}%`,
              height: `${CELL_PCT}%`,
              backgroundColor: startColor ? LUDO_COLORS[startColor].fill : "#FFFDF9",
            }}
            className="absolute flex items-center justify-center border border-[#D8C5B3]/80"
          >
            {isStar && (
              <Star className="h-[58%] w-[58%] text-[#AA9788]" strokeWidth={2} />
            )}
            {startColor && (
              <Star className="h-[54%] w-[54%] text-pure-white/90 fill-pure-white/30" strokeWidth={2} />
            )}
          </div>
        );
      })}

      {/* 4. Centre Finishing Triangles (3x3 area at cols 6..8, rows 6..8) */}
      <svg
        viewBox="0 0 100 100"
        className="absolute"
        style={{
          left: `${6 * CELL_PCT}%`,
          top: `${6 * CELL_PCT}%`,
          width: `${3 * CELL_PCT}%`,
          height: `${3 * CELL_PCT}%`,
        }}
        aria-hidden="true"
      >
        <polygon points="0,0 50,50 0,100" fill={LUDO_COLORS.red.fill} />
        <polygon points="0,0 100,0 50,50" fill={LUDO_COLORS.green.fill} />
        <polygon points="100,0 100,100 50,50" fill={LUDO_COLORS.yellow.fill} />
        <polygon points="0,100 100,100 50,50" fill={LUDO_COLORS.blue.fill} />
        <circle cx="50" cy="50" r="10" fill="#FFFDF9" stroke="#302823" strokeWidth="2" />
      </svg>

      {/* 5. Tokens rendered directly on the board with smooth bounce & eligibility pulse */}
      {tokenEntries.map((entry) => {
        const meta = LUDO_COLORS[entry.color];
        const totalInCell = stackMap.get(entry.stackKey) ?? 1;
        const localIdx = stackIndexMap.get(entry.stackKey) ?? 0;
        stackIndexMap.set(entry.stackKey, localIdx + 1);

        // Fan multiple tokens neatly inside the same cell
        let offX = 0;
        let offY = 0;
        if (totalInCell > 1) {
          const angle = (localIdx / totalInCell) * Math.PI * 2;
          const r = 0.16;
          offX = Math.cos(angle) * r;
          offY = Math.sin(angle) * r;
        }

        const cxPct = (entry.col + 0.5 + offX) * CELL_PCT;
        const cyPct = (entry.row + 0.5 + offY) * CELL_PCT;
        const sizePct = totalInCell > 1 ? CELL_PCT * 0.62 : CELL_PCT * 0.78;
        const isHopping = hoppingKey === entry.key;
        const isCelebrating = celebratingKey === entry.key;
        const isLanding = isHopping && hopBurst === "land";
        const isHomeBurst = isCelebrating && (hopBurst === "home" || hopBurst === "capture");

        return (
          <motion.button
            key={entry.key}
            type="button"
            disabled={!entry.eligible}
            onClick={() => entry.eligible && onSelectToken(entry.slot, entry.tokenIndex)}
            aria-label={`${state.players[entry.slot].name} ${meta.label} token ${entry.tokenIndex + 1}${entry.eligible ? " — tap to move" : ""}`}
            initial={false}
            animate={{
              left: `${cxPct}%`,
              top: `${cyPct}%`,
            }}
            transition={{
              duration: isHopping ? 0.19 : 0.28,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              width: `${sizePct}%`,
              height: `${sizePct}%`,
              zIndex: isHopping ? 50 : entry.eligible ? 40 : 15 + entry.tokenIndex,
            }}
            className={cn(
              "absolute -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center focus:outline-none",
              entry.eligible ? "cursor-pointer" : "cursor-default"
            )}
          >
            {/* Dynamic ground shadow expanding/softening when token lifts */}
            <motion.span
              aria-hidden="true"
              animate={{
                scale: isHopping ? [1, 1.32, 0.96, 1] : 1,
                opacity: isHopping ? [0.28, 0.14, 0.34, 0.26] : 0.24,
              }}
              transition={{ duration: 0.19, ease: "easeOut" }}
              className="pointer-events-none absolute -bottom-[6%] left-[12%] right-[12%] h-[22%] rounded-full bg-espresso/75 blur-[2px]"
            />

            {/* Pulsing selection ring for eligible moves */}
            {entry.eligible && (
              <span
                aria-hidden="true"
                className="absolute -inset-[22%] rounded-full border-2 border-[#C91670] animate-ping opacity-80"
              />
            )}

            {/* Capture / Home celebratory ring */}
            {isHomeBurst && (
              <motion.span
                aria-hidden="true"
                initial={{ scale: 0.7, opacity: 0.95 }}
                animate={{ scale: 2.4, opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#C91670]"
              />
            )}

            {/* Classic polished Ludo token with physical vertical hop + landing bounce */}
            <motion.span
              animate={
                isHopping
                  ? {
                      y: [0, -14, 1.5, 0],
                      scale: isLanding ? [1, 1.16, 0.92, 1.05, 1] : [1, 1.09, 0.96, 1],
                    }
                  : { y: 0, scale: entry.eligible ? 1.1 : 1 }
              }
              transition={{
                duration: isLanding ? 0.32 : 0.19,
                ease: "easeOut",
              }}
              className="relative flex h-full w-full items-center justify-center rounded-full border-2 border-pure-white shadow-[0_3px_8px_rgba(48,40,35,0.45)]"
              style={{
                background: `radial-gradient(circle at 32% 28%, ${meta.ring} 0%, ${meta.fill} 55%, ${meta.dark} 100%)`,
              }}
            >
              <span className="h-[34%] w-[34%] rounded-full bg-pure-white/85" />
            </motion.span>
          </motion.button>
        );
      })}
    </div>
  );
}
