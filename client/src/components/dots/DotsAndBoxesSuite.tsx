"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";
import { motion, AnimatePresence } from "framer-motion";
import {
  RotateCcw,
  Volume2,
  VolumeX,
  Trophy,
  Sparkles,
  Check,
  Settings2,
} from "lucide-react";
import {
  DOTS_COLORS,
  DOTS_SIZE_META,
  applyDotsClaimEdge,
  applyDotsColor,
  applyDotsRematch,
  applyDotsSize,
  applyDotsStart,
  createInitialDotsState,
  getColorMeta,
  type DotsSize,
  type DotsState,
} from "@/lib/dotsAndBoxesEngine";
import { cn } from "@/lib/utils";

export interface DotsMultiplayerProps {
  roomCode: string;
  inviteToken: string;
  memberId: string;
  mySlot: 0 | 1;
}

function playTone(kind: "edge" | "box" | "win", muted: boolean) {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      kind === "win" ? [523, 659, 784] : kind === "box" ? [587, 740] : [420];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const t = ctx.currentTime + i * 0.07;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.05, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.16);
    });
  } catch {
    // ignore audio error
  }
}

export function DotsAndBoxesSuite({
  multiplayer,
}: {
  multiplayer?: DotsMultiplayerProps;
}) {
  const isMultiplayer = Boolean(multiplayer);
  const [state, setState] = useState<DotsState>(() =>
    createInitialDotsState("Player 1", "Player 2", 6)
  );
  const [hoveredEdge, setHoveredEdge] = useState<string | null>(null);
  const [muted, setMuted] = useState(true);
  const [memberCount, setMemberCount] = useState(isMultiplayer ? 1 : 2);

  const fetchState = useCallback(async () => {
    if (!multiplayer) return;
    try {
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/dots?token=${encodeURIComponent(multiplayer.inviteToken)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.dotsState) setState(data.dotsState);
      if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
    } catch {
      // ignore transient error
    }
  }, [multiplayer]);

  useEffect(() => {
    if (!multiplayer) return;
    fetchState();
    const socket = getRoomSocket({
      roomCode: multiplayer.roomCode,
      token: multiplayer.inviteToken,
      memberId: multiplayer.memberId,
    });
    const onDots = (payload: { dotsState?: DotsState; memberCount?: number }) => {
      if (payload?.dotsState) setState(payload.dotsState);
      if (typeof payload?.memberCount === "number") setMemberCount(payload.memberCount);
    };
    socket.on("game:dots", onDots);
    const id = window.setInterval(fetchState, 5000);
    return () => {
      socket.off("game:dots", onDots);
      window.clearInterval(id);
    };
  }, [multiplayer, fetchState]);

  const sendAction = async (payload: Record<string, unknown>) => {
    if (!multiplayer) return;
    try {
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/dots`,
        {
          method: "POST",
          body: JSON.stringify({
            token: multiplayer.inviteToken,
            memberId: multiplayer.memberId,
            ...payload,
          }),
        }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.dotsState) setState(data.dotsState);
      if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
    } catch {
      // ignore transient error
    }
  };

  const canPlay =
    state.phase === "playing" &&
    (!isMultiplayer || (multiplayer && multiplayer.mySlot === state.activeSlot));

  const p0Color = getColorMeta(state.players[0].colorId);
  const p1Color = getColorMeta(state.players[1].colorId);
  const activeColor = state.activeSlot === 0 ? p0Color : p1Color;

  const p0Score = Object.values(state.boxes).filter((v) => v === 0).length;
  const p1Score = Object.values(state.boxes).filter((v) => v === 1).length;
  const totalBoxes = (state.dots - 1) * (state.dots - 1);
  const remainingBoxes = totalBoxes - p0Score - p1Score;

  const handleSize = (dots: DotsSize) => {
    if (isMultiplayer) sendAction({ action: "size", dots });
    else setState((prev) => applyDotsSize(prev, dots));
  };

  const handleColor = (slot: 0 | 1, colorId: string) => {
    if (isMultiplayer) sendAction({ action: "color", colorId });
    else setState((prev) => applyDotsColor(prev, slot, colorId));
  };

  const handleStart = () => {
    if (isMultiplayer) sendAction({ action: "start" });
    else setState((prev) => applyDotsStart(prev));
  };

  const handleClaim = (type: "h" | "v", r: number, c: number) => {
    if (!canPlay) return;
    if (type === "h" && state.hEdges[`${r}-${c}`] !== undefined) return;
    if (type === "v" && state.vEdges[`${r}-${c}`] !== undefined) return;

    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(10);
      } catch {
        // ignore
      }
    }

    if (isMultiplayer) {
      sendAction({ action: "claim", edgeType: type, r, c });
    } else {
      setState((prev) => {
        const next = applyDotsClaimEdge(prev, prev.activeSlot, type, r, c);
        if (next.phase === "finished") playTone("win", muted);
        else if (next.lastCapturedBoxes.length > 0) playTone("box", muted);
        else playTone("edge", muted);
        return next;
      });
    }
  };

  const handleRematch = () => {
    if (isMultiplayer) sendAction({ action: "rematch" });
    else setState((prev) => applyDotsRematch(prev));
  };

  const handleBackToSetup = () => {
    if (isMultiplayer) sendAction({ action: "setup" });
    else
      setState((prev) =>
        createInitialDotsState(prev.players[0].name, prev.players[1].name, prev.dots)
      );
  };

  /* ---------- PHASE 1: SETUP (BOARD SIZE + COLOURS) ---------- */
  if (state.phase === "setup") {
    const slots: (0 | 1)[] =
      isMultiplayer && multiplayer ? [multiplayer.mySlot] : [0, 1];

    return (
      <div className="mx-auto max-w-2xl space-y-7">
        <div className="text-center space-y-1.5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
            Dots &amp; Boxes · Setup
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
            Pick your board &amp; colours
          </h3>
          <p className="text-xs sm:text-sm text-muted-brown">
            Default is Large (6×6 dots, 25 playable boxes).
          </p>
        </div>

        {/* Board Size Selector */}
        <div className="space-y-2.5 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
            Board Size
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {([4, 5, 6] as DotsSize[]).map((sz) => {
              const meta = DOTS_SIZE_META[sz];
              const active = state.dots === sz;
              return (
                <button
                  key={sz}
                  type="button"
                  onClick={() => handleSize(sz)}
                  className={cn(
                    "rounded-2xl border p-3.5 text-center transition cursor-pointer",
                    active
                      ? "border-[#C91670] bg-[#F5D5E5]/55 shadow-xs"
                      : "border-sand bg-warm-ivory/60 hover:border-espresso/40"
                  )}
                >
                  <p className="font-display text-sm sm:text-base font-semibold text-espresso">
                    {meta.label}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-brown">
                    {meta.boxes} boxes
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Colour Selection */}
        <div
          className={cn(
            "grid gap-4",
            slots.length === 2 ? "sm:grid-cols-2" : "max-w-md mx-auto"
          )}
        >
          {slots.map((slot) => {
            const p = state.players[slot];
            const other = state.players[slot === 0 ? 1 : 0];
            return (
              <div
                key={slot}
                className="rounded-3xl border border-sand bg-warm-ivory/60 p-5 space-y-3"
              >
                <p className="font-display text-lg font-semibold text-espresso">
                  {p.name}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {DOTS_COLORS.map((c) => {
                    const mine = p.colorId === c.id;
                    const taken = other.colorId === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        disabled={taken}
                        onClick={() => handleColor(slot, c.id)}
                        className={cn(
                          "flex items-center gap-2 rounded-xl border p-2.5 text-xs font-semibold transition",
                          mine
                            ? "border-espresso bg-pure-white ring-2 ring-[#C91670]/40"
                            : taken
                              ? "border-sand/50 opacity-40 cursor-not-allowed"
                              : "border-sand bg-pure-white/75 hover:border-espresso/40 cursor-pointer"
                        )}
                      >
                        <span
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
                          style={{ backgroundColor: c.stroke }}
                        >
                          {mine && <Check className="h-3 w-3 text-pure-white" />}
                        </span>
                        <span className="truncate text-espresso">{c.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleStart}
            className="rounded-full bg-[#C91670] px-9 py-3.5 text-sm font-semibold text-pure-white shadow-[0_12px_28px_-12px_rgba(201,22,112,0.7)] transition hover:bg-[#A6115B] cursor-pointer"
          >
            Start Game ({DOTS_SIZE_META[state.dots].label})
          </button>
        </div>
      </div>
    );
  }

  /* ---------- SVG GRID GEOMETRY ---------- */
  const pad = 28;
  const gap = 64;
  const span = (state.dots - 1) * gap;
  const vb = span + pad * 2;
  const boxCount = state.dots - 1;
  const dotRadius = state.dots === 6 ? 7.5 : state.dots === 5 ? 8.5 : 9.5;

  const isWin = state.phase === "finished";

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Info & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="rounded-full bg-[#F5D5E5] px-4 py-1.5 font-semibold text-espresso">
            {isMultiplayer && memberCount < 2
              ? "Waiting for partner to join…"
              : state.message}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer",
              !muted
                ? "border-[#29C8D6] bg-[#E9F9FB] text-[#1A97A3]"
                : "border-sand bg-pure-white text-muted-brown hover:text-espresso"
            )}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={handleBackToSetup}
            aria-label="Board setup"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso hover:border-[#C91670] cursor-pointer"
          >
            <Settings2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRematch}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-[#C91670] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Player Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {([0, 1] as const).map((slot) => {
          const p = state.players[slot];
          const c = slot === 0 ? p0Color : p1Color;
          const score = slot === 0 ? p0Score : p1Score;
          const active = state.phase === "playing" && state.activeSlot === slot;
          const won = isWin && state.winnerSlot === slot;
          const isMe = isMultiplayer && multiplayer?.mySlot === slot;

          return (
            <div
              key={slot}
              style={{
                borderColor: active || won ? c.stroke : undefined,
                boxShadow:
                  active || won ? `0 12px 26px -14px ${c.stroke}80` : undefined,
              }}
              className={cn(
                "flex items-center justify-between gap-2 rounded-2xl border p-3.5 sm:p-4 transition-all",
                active || won ? "bg-pure-white" : "border-sand/80 bg-warm-ivory/65"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-pure-white shadow-xs"
                  style={{ backgroundColor: c.stroke }}
                >
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-espresso">
                    {p.name} {isMe ? "(You)" : ""}
                  </p>
                  <p className="text-[11px] text-muted-brown">
                    {won ? "Winner" : active ? "Active turn" : c.label}
                  </p>
                </div>
              </div>

              <motion.span
                key={score}
                initial={{ scale: 1.3 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.25 }}
                className="font-display text-2xl sm:text-3xl font-semibold text-espresso tabular-nums"
              >
                {score}
              </motion.span>
            </div>
          );
        })}
      </div>

      {/* Match Stats Strip */}
      <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-brown">
        <span>Round {state.round}</span>
        <span>·</span>
        <span>Total {totalBoxes}</span>
        <span>·</span>
        <span>Remaining {remainingBoxes}</span>
      </div>

      {/* Main Responsive Square SVG Board */}
      <div className="mx-auto w-full max-w-[520px] rounded-[28px] border border-sand bg-[#FFFDF9] p-3 sm:p-5 shadow-[0_22px_55px_-28px_rgba(48,40,35,0.3)]">
        <svg
          viewBox={`0 0 ${vb} ${vb}`}
          className="block h-auto w-full select-none touch-manipulation"
          role="img"
          aria-label={`Dots and boxes board ${state.dots} by ${state.dots}`}
        >
          {/* 1. Captured Boxes */}
          {Array.from({ length: boxCount }).map((_, br) =>
            Array.from({ length: boxCount }).map((__, bc) => {
              const key = `${br}-${bc}`;
              const owner = state.boxes[key];
              if (owner === undefined) return null;
              const c = owner === 0 ? p0Color : p1Color;
              const justCaptured = state.lastCapturedBoxes.includes(key);
              const x = pad + bc * gap;
              const y = pad + br * gap;
              return (
                <g key={`box-${key}`}>
                  <motion.rect
                    x={x + 4}
                    y={y + 4}
                    width={gap - 8}
                    height={gap - 8}
                    rx={8}
                    fill={c.fill}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 280, damping: 20 }}
                    style={{ transformOrigin: `${x + gap / 2}px ${y + gap / 2}px` }}
                  />
                  <text
                    x={x + gap / 2}
                    y={y + gap / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill={c.text}
                    fontSize={state.dots === 6 ? 16 : 19}
                    fontWeight="700"
                  >
                    {state.players[owner].name.slice(0, 1).toUpperCase()}
                  </text>
                  {justCaptured && (
                    <motion.text
                      x={x + gap / 2}
                      y={y + gap / 2 - 14}
                      textAnchor="middle"
                      fill={c.stroke}
                      fontSize="13"
                      fontWeight="700"
                      initial={{ opacity: 1, y: 0 }}
                      animate={{ opacity: 0, y: -18 }}
                      transition={{ duration: 0.75, ease: "easeOut" }}
                    >
                      +1
                    </motion.text>
                  )}
                </g>
              );
            })
          )}

          {/* 2. Horizontal Edges */}
          {Array.from({ length: state.dots }).map((_, r) =>
            Array.from({ length: boxCount }).map((__, c) => {
              const key = `${r}-${c}`;
              const owner = state.hEdges[key];
              const isHover = hoveredEdge === `h-${key}` && owner === undefined && canPlay;
              const x1 = pad + c * gap;
              const x2 = pad + (c + 1) * gap;
              const y = pad + r * gap;

              return (
                <g
                  key={`h-${key}`}
                  onPointerEnter={() => setHoveredEdge(`h-${key}`)}
                  onPointerLeave={() => setHoveredEdge(null)}
                  onClick={() => handleClaim("h", r, c)}
                  className={owner === undefined && canPlay ? "cursor-pointer" : "cursor-default"}
                >
                  {/* Wide invisible touch hit target */}
                  <line x1={x1} y1={y} x2={x2} y2={y} stroke="transparent" strokeWidth={24} />
                  {owner === undefined ? (
                    <line
                      x1={x1 + 8}
                      y1={y}
                      x2={x2 - 8}
                      y2={y}
                      stroke={isHover ? activeColor.stroke : "#D8C5B3"}
                      strokeWidth={isHover ? 6 : 3}
                      strokeDasharray={isHover ? undefined : "5 6"}
                      strokeLinecap="round"
                      opacity={isHover ? 0.65 : 0.75}
                    />
                  ) : (
                    <motion.line
                      x1={x1}
                      y1={y}
                      x2={x2}
                      y2={y}
                      stroke={owner === 0 ? p0Color.stroke : p1Color.stroke}
                      strokeWidth={7}
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    />
                  )}
                </g>
              );
            })
          )}

          {/* 3. Vertical Edges */}
          {Array.from({ length: boxCount }).map((_, r) =>
            Array.from({ length: state.dots }).map((__, c) => {
              const key = `${r}-${c}`;
              const owner = state.vEdges[key];
              const isHover = hoveredEdge === `v-${key}` && owner === undefined && canPlay;
              const x = pad + c * gap;
              const y1 = pad + r * gap;
              const y2 = pad + (r + 1) * gap;

              return (
                <g
                  key={`v-${key}`}
                  onPointerEnter={() => setHoveredEdge(`v-${key}`)}
                  onPointerLeave={() => setHoveredEdge(null)}
                  onClick={() => handleClaim("v", r, c)}
                  className={owner === undefined && canPlay ? "cursor-pointer" : "cursor-default"}
                >
                  <line x1={x} y1={y1} x2={x} y2={y2} stroke="transparent" strokeWidth={24} />
                  {owner === undefined ? (
                    <line
                      x1={x}
                      y1={y1 + 8}
                      x2={x}
                      y2={y2 - 8}
                      stroke={isHover ? activeColor.stroke : "#D8C5B3"}
                      strokeWidth={isHover ? 6 : 3}
                      strokeDasharray={isHover ? undefined : "5 6"}
                      strokeLinecap="round"
                      opacity={isHover ? 0.65 : 0.75}
                    />
                  ) : (
                    <motion.line
                      x1={x}
                      y1={y1}
                      x2={x}
                      y2={y2}
                      stroke={owner === 0 ? p0Color.stroke : p1Color.stroke}
                      strokeWidth={7}
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.2, ease: "easeOut" }}
                    />
                  )}
                </g>
              );
            })
          )}

          {/* 4. Crisp Circular Dots */}
          {Array.from({ length: state.dots }).map((_, r) =>
            Array.from({ length: state.dots }).map((__, c) => (
              <circle
                key={`dot-${r}-${c}`}
                cx={pad + c * gap}
                cy={pad + r * gap}
                r={dotRadius}
                fill="#302823"
                stroke="#FFFDF9"
                strokeWidth="2"
              />
            ))
          )}
        </svg>
      </div>

      {/* Winner / Draw Banner */}
      <AnimatePresence>
        {isWin && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0 }}
            className="mx-auto max-w-md rounded-3xl border-2 border-[#C91670]/45 bg-pure-white p-6 text-center shadow-editorial space-y-3"
          >
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5D5E5] text-[#C91670]">
              {state.winnerSlot === "draw" ? (
                <Sparkles className="h-5 w-5" />
              ) : (
                <Trophy className="h-5 w-5" />
              )}
            </span>
            <h3 className="font-display text-2xl font-semibold text-espresso">
              {state.message}
            </h3>
            <p className="text-xs text-muted-brown">
              Match wins — {state.players[0].name}: {state.matchWins[0]} · Draws:{" "}
              {state.matchWins.draws} · {state.players[1].name}: {state.matchWins[1]}
            </p>
            <div className="pt-1 flex flex-wrap justify-center gap-2.5">
              <button
                type="button"
                onClick={handleRematch}
                className="rounded-full bg-[#C91670] px-7 py-2.5 text-sm font-semibold text-pure-white hover:bg-[#A6115B] cursor-pointer"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={handleBackToSetup}
                className="rounded-full border border-sand px-5 py-2.5 text-xs font-semibold text-espresso hover:border-espresso cursor-pointer"
              >
                Change Size
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
