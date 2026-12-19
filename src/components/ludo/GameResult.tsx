"use client";

import React from "react";
import { motion } from "framer-motion";
import { Trophy, RotateCcw } from "lucide-react";
import { LUDO_COLORS, type LudoPlayerState } from "@/lib/ludoEngine";

export function GameResult({
  winner,
  rolls,
  onRestart,
}: {
  winner: LudoPlayerState;
  rolls: number;
  onRestart: () => void;
}) {
  const meta = winner.color ? LUDO_COLORS[winner.color] : null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-md rounded-3xl border-2 border-[#C91670]/45 bg-pure-white p-7 text-center shadow-[0_22px_50px_-20px_rgba(201,22,112,0.4)] space-y-4"
    >
      <span
        className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-4 border-pure-white shadow-md"
        style={{ backgroundColor: meta?.fill ?? "#C91670" }}
      >
        <Trophy className="h-7 w-7 text-pure-white" />
      </span>

      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
        Winner
      </p>
      <h3 className="font-display text-3xl font-semibold text-espresso">
        {winner.name} wins!
      </h3>
      <p className="text-sm text-muted-brown">
        All four {meta?.label ?? ""} tokens made it home in {rolls} dice rolls.
      </p>

      <div className="pt-2">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-7 py-3 text-sm font-semibold text-pure-white shadow-md transition hover:bg-[#A6115B]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Play Again</span>
        </button>
      </div>
    </motion.div>
  );
}
