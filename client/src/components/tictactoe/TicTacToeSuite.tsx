"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Volume2, VolumeX, Heart, Sparkles } from "lucide-react";
import {
  applyTTTChangeMode,
  applyTTTMove,
  applyTTTNextRound,
  applyTTTResetMatch,
  createInitialTTTState,
  type TTTMode,
  type TicTacToeState,
} from "@/lib/ticTacToeEngine";
import { cn } from "@/lib/utils";
import { apiFetch } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";

export interface TTTMultiplayerProps {
  roomCode: string;
  inviteToken: string;
  memberId: string;
  mySlot: 0 | 1;
}

function playTone(kind: "place" | "win" | "draw" | "round", muted: boolean) {
  if (muted) return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes =
      kind === "win"
        ? [523, 659, 784]
        : kind === "draw"
          ? [392, 349]
          : kind === "round"
            ? [440, 554]
            : [480];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      const t = ctx.currentTime + i * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.055, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.18);
    });
  } catch {
    // ignore audio errors
  }
}

/* Sequential SVG stroke-drawn X */
function AnimatedX({ isWinning }: { isWinning: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 80 80"
      fill="none"
      className="h-[58%] w-[58%] overflow-visible"
      aria-hidden="true"
      animate={isWinning ? { scale: [1, 1.14, 1] } : { scale: 1 }}
      transition={
        isWinning
          ? { duration: 0.9, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut" }
          : { duration: 0.25 }
      }
    >
      <motion.line
        x1="16"
        y1="16"
        x2="64"
        y2="64"
        stroke="#C91670"
        strokeWidth="9"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.2 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.line
        x1="64"
        y1="16"
        x2="16"
        y2="64"
        stroke="#C91670"
        strokeWidth="9"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.2 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.24, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.svg>
  );
}

/* Smooth SVG stroke-drawn O */
function AnimatedO({ isWinning }: { isWinning: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 80 80"
      fill="none"
      className="h-[58%] w-[58%] overflow-visible"
      aria-hidden="true"
      animate={isWinning ? { scale: [1, 1.14, 1] } : { scale: 1 }}
      transition={
        isWinning
          ? { duration: 0.9, repeat: Infinity, repeatDelay: 0.6, ease: "easeInOut" }
          : { duration: 0.25 }
      }
    >
      <motion.circle
        cx="40"
        cy="40"
        r="24"
        stroke="#29C8D6"
        strokeWidth="9"
        strokeLinecap="round"
        initial={{ pathLength: 0, opacity: 0.2, scale: 0.86 }}
        animate={{ pathLength: 1, opacity: 1, scale: 1 }}
        transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      />
    </motion.svg>
  );
}

/* Winning line SVG coordinates inside 300x300 board viewBox */
function getWinLineCoords(line: [number, number, number]) {
  const center = (idx: number) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    return { x: col * 100 + 50, y: row * 100 + 50 };
  };
  const a = center(line[0]);
  const b = center(line[2]);
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}

export function TicTacToeSuite({
  multiplayer,
}: {
  multiplayer?: TTTMultiplayerProps;
}) {
  const isMultiplayer = Boolean(multiplayer);
  const [state, setState] = useState<TicTacToeState>(() =>
    createInitialTTTState("Player 1", "Player 2")
  );
  const [muted, setMuted] = useState(true); // muted by default until enabled
  const [confirmReset, setConfirmReset] = useState(false);
  const [memberCount, setMemberCount] = useState(isMultiplayer ? 1 : 2);
  const lastSeqRef = useRef(0);

  const fetchState = useCallback(async () => {
    if (!multiplayer) return;
    try {
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/tictactoe?token=${encodeURIComponent(multiplayer.inviteToken)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.tttState) setState(data.tttState);
      if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
    } catch {
      // ignore transient network drop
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
    const onTTT = (payload: { tttState?: TicTacToeState; memberCount?: number }) => {
      if (payload?.tttState) setState(payload.tttState);
      if (typeof payload?.memberCount === "number") setMemberCount(payload.memberCount);
    };
    socket.on("game:tictactoe", onTTT);
    const id = window.setInterval(fetchState, 5000);
    return () => {
      socket.off("game:tictactoe", onTTT);
      window.clearInterval(id);
    };
  }, [multiplayer, fetchState]);

  // Play subtle audio & haptic feedback when state advances
  useEffect(() => {
    if (state.seq === lastSeqRef.current) return;
    lastSeqRef.current = state.seq;
    if (state.seq === 0) return;

    if (state.status === "won" || state.status === "match_won") {
      playTone("win", muted);
    } else if (state.status === "draw") {
      playTone("draw", muted);
    } else {
      playTone("place", muted);
    }
  }, [state.seq, state.status, muted]);

  const sendAction = async (payload: Record<string, unknown>) => {
    if (!multiplayer) return;
    try {
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/tictactoe`,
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
      if (data.tttState) setState(data.tttState);
      if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
    } catch {
      // ignore transient error
    }
  };

  const canPlay =
    state.status === "playing" &&
    (!isMultiplayer || (multiplayer && multiplayer.mySlot === state.activeSlot));

  const handleCellClick = (index: number) => {
    if (!canPlay || state.board[index] !== null) return;
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      try {
        navigator.vibrate(14);
      } catch {
        // ignore
      }
    }
    if (isMultiplayer) {
      sendAction({ action: "move", index });
    } else {
      setState((prev) => applyTTTMove(prev, prev.activeSlot, index));
    }
  };

  const handleNextRound = () => {
    playTone("round", muted);
    setConfirmReset(false);
    if (isMultiplayer) {
      sendAction({ action: "next-round" });
    } else {
      setState((prev) => applyTTTNextRound(prev));
    }
  };

  const handleResetMatch = () => {
    playTone("round", muted);
    setConfirmReset(false);
    if (isMultiplayer) {
      sendAction({ action: "reset" });
    } else {
      setState((prev) => applyTTTResetMatch(prev));
    }
  };

  const handleModeChange = (mode: TTTMode) => {
    setConfirmReset(false);
    if (isMultiplayer) {
      sendAction({ action: "mode", mode });
    } else {
      setState((prev) => applyTTTChangeMode(prev, mode));
    }
  };

  const isFinished =
    state.status === "won" || state.status === "draw" || state.status === "match_won";
  const isWin = state.status === "won" || state.status === "match_won";

  const turnBadgeText = (() => {
    if (state.status !== "playing") return state.message;
    if (isMultiplayer && multiplayer) {
      if (memberCount < 2) return "Waiting for your partner to join…";
      return multiplayer.mySlot === state.activeSlot
        ? `Your turn (${state.players[state.activeSlot].symbol})`
        : `${state.players[state.activeSlot].name}'s turn`;
    }
    return state.message;
  })();

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      {/* Mode selector + sound */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-sand bg-warm-ivory p-1">
          {(
            [
              { id: "classic", label: "Classic" },
              { id: "bo3", label: "Best of 3" },
              { id: "bo5", label: "Best of 5" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleModeChange(m.id)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition cursor-pointer",
                state.mode === m.id
                  ? "bg-[#C91670] text-pure-white shadow-xs"
                  : "text-muted-brown hover:text-espresso"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-soft-nude px-3 py-1 font-mono text-[11px] font-semibold text-espresso">
            Round {state.round}
          </span>
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            aria-pressed={!muted}
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-full border transition cursor-pointer",
              !muted
                ? "border-[#29C8D6] bg-[#E9F9FB] text-[#1A97A3]"
                : "border-sand bg-pure-white text-muted-brown hover:text-espresso"
            )}
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Player Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {([0, 1] as const).map((slot) => {
          const p = state.players[slot];
          const isActive = state.status === "playing" && state.activeSlot === slot;
          const isWinner = isWin && state.winnerSlot === slot;
          const isX = slot === 0;
          const isMe = isMultiplayer && multiplayer?.mySlot === slot;

          return (
            <motion.div
              key={slot}
              animate={{ y: isActive || isWinner ? -2 : 0 }}
              transition={{ duration: 0.25 }}
              className={cn(
                "relative flex items-center justify-between gap-2 rounded-2xl border p-3.5 sm:p-4 transition-all",
                isActive || isWinner
                  ? isX
                    ? "border-[#C91670] bg-pure-white shadow-[0_12px_28px_-14px_rgba(201,22,112,0.45)]"
                    : "border-[#29C8D6] bg-pure-white shadow-[0_12px_28px_-14px_rgba(41,200,214,0.45)]"
                  : "border-sand/80 bg-warm-ivory/65"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-pure-white shadow-xs",
                    isX ? "bg-[#C91670]" : "bg-[#29C8D6]"
                  )}
                >
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-espresso">
                    {p.name} {isMe ? "(You)" : ""}
                  </p>
                  <p className="text-[11px] font-medium text-muted-brown">
                    {p.symbol} · {isWinner ? "Winner" : isActive ? "Active" : "Waiting"}
                  </p>
                </div>
              </div>

              <span className="font-display text-2xl font-semibold text-espresso tabular-nums">
                {state.scores[slot]}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Turn / Status Pill */}
      <div className="flex justify-center">
        <AnimatePresence mode="wait">
          <motion.span
            key={turnBadgeText}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className={cn(
              "inline-flex items-center gap-2 rounded-full px-5 py-1.5 text-xs font-semibold",
              isWin
                ? "bg-[#C91670] text-pure-white shadow-sm"
                : state.status === "draw"
                  ? "bg-soft-nude text-espresso"
                  : "bg-[#F5D5E5] text-espresso"
            )}
          >
            {isWin && <Heart className="h-3.5 w-3.5 fill-current" />}
            {state.status === "draw" && <Sparkles className="h-3.5 w-3.5 text-[#C91670]" />}
            <span>{turnBadgeText}</span>
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Centered Large 3x3 Board */}
      <div className="relative mx-auto w-full max-w-[380px] sm:max-w-[420px]">
        {/* Subtle floating hearts & sparkles on win */}
        <AnimatePresence>
          {isWin && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-8 left-0 right-0 z-20 flex justify-center gap-6"
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 20, scale: 0.6 }}
                  animate={{ opacity: [0, 1, 0], y: -26, scale: [0.7, 1.15, 0.85] }}
                  transition={{ duration: 1.4, delay: i * 0.16, ease: "easeOut" }}
                  className="text-[#C91670]"
                >
                  {i === 1 ? (
                    <Heart className="h-5 w-5 fill-current" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                </motion.span>
              ))}
            </div>
          )}
        </AnimatePresence>

        <div
          className={cn(
            "relative grid aspect-square grid-cols-3 gap-3 rounded-[28px] border border-sand bg-warm-ivory/80 p-3.5 sm:p-4 shadow-[0_22px_50px_-28px_rgba(48,40,35,0.3)]",
            state.status === "draw" && "border-taupe/70"
          )}
        >
          {state.board.map((cell, idx) => {
            const winning = state.winningLine?.includes(idx) ?? false;
            const empty = cell === null;

            return (
              <motion.button
                key={idx}
                type="button"
                disabled={!canPlay || !empty}
                onClick={() => handleCellClick(idx)}
                whileTap={canPlay && empty ? { scale: 0.94 } : undefined}
                aria-label={`Cell ${idx + 1}${cell === 0 ? ", X" : cell === 1 ? ", O" : ", empty"}`}
                className={cn(
                  "relative flex aspect-square items-center justify-center rounded-2xl border transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C91670]",
                  winning
                    ? "border-[#C91670] bg-[#F5D5E5]/65 shadow-sm"
                    : empty
                      ? canPlay
                        ? "border-sand/85 bg-pure-white hover:border-[#C91670]/55 hover:bg-[#FBF2F6] cursor-pointer"
                        : "border-sand/70 bg-pure-white/80 cursor-default"
                      : "border-sand/85 bg-pure-white cursor-default"
                )}
              >
                {cell === 0 && <AnimatedX isWinning={winning} />}
                {cell === 1 && <AnimatedO isWinning={winning} />}
              </motion.button>
            );
          })}

          {/* Glowing SVG line across the 3 winning cells */}
          {state.winningLine && (() => {
            const { x1, y1, x2, y2 } = getWinLineCoords(state.winningLine);
            return (
              <svg
                viewBox="0 0 300 300"
                className="pointer-events-none absolute inset-3.5 sm:inset-4 h-[calc(100%-28px)] sm:h-[calc(100%-32px)] w-[calc(100%-28px)] sm:w-[calc(100%-32px)]"
                aria-hidden="true"
              >
                <motion.line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#C91670"
                  strokeWidth="12"
                  strokeOpacity="0.22"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                />
                <motion.line
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke="#C91670"
                  strokeWidth="5.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.42, ease: "easeOut" }}
                />
              </svg>
            );
          })()}
        </div>
      </div>

      {/* Scoreboard & Controls */}
      <div className="flex flex-col items-center gap-4 pt-1">
        <div className="flex items-center gap-6 text-xs font-medium text-muted-brown">
          <span>
            {state.players[0].name}: <strong className="text-espresso tabular-nums">{state.scores[0]}</strong>
          </span>
          <span>
            Draws: <strong className="text-espresso tabular-nums">{state.scores.draws}</strong>
          </span>
          <span>
            {state.players[1].name}: <strong className="text-espresso tabular-nums">{state.scores[1]}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {isFinished ? (
            <button
              type="button"
              onClick={handleNextRound}
              className="inline-flex items-center gap-2 rounded-full bg-[#C91670] px-7 py-2.5 text-sm font-semibold text-pure-white shadow-[0_10px_24px_-12px_rgba(201,22,112,0.7)] transition hover:bg-[#A6115B] cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>
                {state.status === "match_won"
                  ? "Play Again"
                  : state.status === "draw"
                    ? "Rematch"
                    : "Next Round"}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextRound}
              className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-pure-white px-5 py-2 text-xs font-semibold text-espresso hover:border-[#C91670] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>New Round</span>
            </button>
          )}

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="rounded-full border border-sand bg-transparent px-4 py-2 text-xs font-medium text-muted-brown hover:border-espresso hover:text-espresso cursor-pointer"
            >
              Reset Match
            </button>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#C91670]/45 bg-[#F5D5E5]/60 px-3 py-1.5 text-xs">
              <span className="font-medium text-espresso">Reset scores?</span>
              <button
                type="button"
                onClick={handleResetMatch}
                className="rounded-full bg-[#C91670] px-2.5 py-0.5 text-[11px] font-semibold text-pure-white cursor-pointer"
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-1.5 text-[11px] font-medium text-muted-brown hover:text-espresso cursor-pointer"
              >
                No
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
