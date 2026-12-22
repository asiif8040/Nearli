"use client";

import React from "react";
import { HOME_STEP, LUDO_COLORS, type LudoPlayerState } from "@/lib/ludoEngine";
import { cn } from "@/lib/utils";

export function PlayerStatus({
  player,
  active,
  isMe,
}: {
  player: LudoPlayerState;
  active: boolean;
  isMe?: boolean;
}) {
  const meta = player.color ? LUDO_COLORS[player.color] : null;
  const homeCount = player.tokens.filter((t) => t === HOME_STEP).length;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition-all",
        active
          ? "border-[#C91670] bg-pure-white shadow-[0_10px_24px_-14px_rgba(201,22,112,0.5)]"
          : "border-sand/80 bg-warm-ivory/60"
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-pure-white shadow-xs"
          style={{ backgroundColor: meta?.fill ?? "#AA9788" }}
        >
          <span className="h-2.5 w-2.5 rounded-full bg-pure-white/85" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-espresso">
            {player.name} {isMe ? "(You)" : ""}
          </p>
          <p className="text-[11px] text-muted-brown">
            {active ? "Active turn" : meta?.label ?? "Waiting"}
          </p>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-mono text-sm font-semibold text-espresso tabular-nums">
          {homeCount}/4
        </p>
        <p className="text-[10px] uppercase tracking-[0.12em] text-muted-brown">
          Home
        </p>
      </div>
    </div>
  );
}
