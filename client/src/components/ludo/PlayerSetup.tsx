"use client";

import React from "react";
import { Check } from "lucide-react";
import {
  COLOR_ORDER,
  LUDO_COLORS,
  type LudoColor,
  type LudoGameState,
} from "@/lib/ludoEngine";
import { cn } from "@/lib/utils";

export function PlayerSetup({
  state,
  mySlot,
  isMultiplayer,
  onSelectColor,
  onConfirm,
}: {
  state: LudoGameState;
  mySlot: 0 | 1 | null;
  isMultiplayer: boolean;
  onSelectColor: (slot: 0 | 1, color: LudoColor) => void;
  onConfirm: (slot: 0 | 1) => void;
}) {
  const slots: (0 | 1)[] = isMultiplayer && mySlot !== null ? [mySlot] : [0, 1];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="text-center space-y-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
          Classic Ludo · Setup
        </p>
        <h3 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
          Choose your token colour
        </h3>
        <p className="text-xs sm:text-sm text-muted-brown">
          Each player picks a unique colour with four tokens. Game starts when both confirm.
        </p>
      </div>

      <div className={cn("grid gap-5", slots.length === 2 ? "sm:grid-cols-2" : "max-w-md mx-auto")}>
        {slots.map((slot) => {
          const player = state.players[slot];
          const other = state.players[slot === 0 ? 1 : 0];
          const chosenMeta = player.color ? LUDO_COLORS[player.color] : null;

          return (
            <div
              key={slot}
              className="rounded-3xl border border-sand bg-warm-ivory/65 p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-display text-lg font-semibold text-espresso">
                    {player.name}
                  </p>
                  <p className="text-[11px] text-muted-brown">
                    {player.confirmed
                      ? "Confirmed & ready"
                      : chosenMeta
                        ? `${chosenMeta.label} selected`
                        : "Pick a colour"}
                  </p>
                </div>

                {chosenMeta && (
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-pure-white shadow-sm"
                    style={{ backgroundColor: chosenMeta.fill }}
                  >
                    <span className="h-2.5 w-2.5 rounded-full bg-pure-white/85" />
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {COLOR_ORDER.map((color) => {
                  const meta = LUDO_COLORS[color];
                  const isMine = player.color === color;
                  const isTaken = other.color === color;

                  return (
                    <button
                      key={color}
                      type="button"
                      disabled={isTaken || player.confirmed}
                      onClick={() => onSelectColor(slot, color)}
                      className={cn(
                        "flex items-center gap-2.5 rounded-2xl border p-3 text-left text-xs font-semibold transition",
                        isMine
                          ? "border-espresso bg-pure-white ring-2 ring-[#C91670]/45 shadow-xs"
                          : isTaken
                            ? "border-sand/50 bg-ivory-deep/50 opacity-45 cursor-not-allowed"
                            : "border-sand bg-pure-white/80 hover:border-espresso/40 cursor-pointer"
                      )}
                    >
                      <span
                        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-pure-white shadow-xs"
                        style={{ backgroundColor: meta.fill }}
                      >
                        {isMine && <Check className="h-3 w-3 text-pure-white" />}
                      </span>
                      <span className="truncate text-espresso">
                        {meta.label}
                        {isTaken ? " (taken)" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                disabled={!player.color || player.confirmed}
                onClick={() => onConfirm(slot)}
                className={cn(
                  "w-full rounded-full py-2.5 text-xs font-semibold uppercase tracking-[0.12em] transition",
                  player.confirmed
                    ? "bg-emerald-600 text-pure-white cursor-default"
                    : player.color
                      ? "bg-[#C91670] text-pure-white hover:bg-[#A6115B] cursor-pointer"
                      : "bg-sand/60 text-muted-brown cursor-not-allowed"
                )}
              >
                {player.confirmed ? "Ready ✓" : "Confirm Colour"}
              </button>
            </div>
          );
        })}
      </div>

      {isMultiplayer && (
        <div className="text-center text-xs text-muted-brown">
          Partner status:{" "}
          <strong className="text-espresso">
            {state.players[mySlot === 0 ? 1 : 0].confirmed
              ? `${state.players[mySlot === 0 ? 1 : 0].name} is ready (${state.players[mySlot === 0 ? 1 : 0].color})`
              : state.players[mySlot === 0 ? 1 : 0].color
                ? `${state.players[mySlot === 0 ? 1 : 0].name} chose ${state.players[mySlot === 0 ? 1 : 0].color}`
                : "Choosing colour…"}
          </strong>
        </div>
      )}
    </div>
  );
}
