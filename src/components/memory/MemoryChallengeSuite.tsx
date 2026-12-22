"use client";

import React, { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";
import { motion, AnimatePresence } from "framer-motion";
import {
  RotateCcw,
  Eye,
  Shield,
  Clock,
  Sparkles,
  Zap,
  Undo2,
  Trophy,
  Settings2,
  Flame,
  Star,
} from "lucide-react";
import {
  CHALLENGES,
  DIFFICULTY_CONFIGS,
  MEMORY_THEMES,
  applyMemoryFlip,
  applyMemoryPowerUp,
  applyMemoryResolveMismatch,
  applyMemoryStart,
  createInitialMemoryState,
  getLevelFromXp,
  type MemoryDifficulty,
  type MemoryMode,
  type MemoryState,
  type MemoryThemeId,
  type PowerUpId,
} from "@/lib/memoryEngine";
import { cn } from "@/lib/utils";

export interface MemoryMultiplayerProps {
  roomCode: string;
  inviteToken: string;
  memberId: string;
  mySlot: 0 | 1;
}

const XP_KEY = "nearli_memory_xp_v1";

const POWER_UP_META: {
  id: PowerUpId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "peek", label: "Peek", icon: Eye },
  { id: "shield", label: "Shield", icon: Shield },
  { id: "time", label: "+10s", icon: Clock },
  { id: "lucky", label: "Lucky", icon: Sparkles },
  { id: "double", label: "2× Pts", icon: Zap },
  { id: "undo", label: "Undo", icon: Undo2 },
];

export function MemoryChallengeSuite({
  multiplayer,
}: {
  multiplayer?: MemoryMultiplayerProps;
}) {
  const isMultiplayer = Boolean(multiplayer);
  const [state, setState] = useState<MemoryState>(() =>
    createInitialMemoryState("Player 1", "Player 2")
  );
  const [xp, setXp] = useState(0);
  const [awardedSeq, setAwardedSeq] = useState(0);
  const [nowTs, setNowTs] = useState(() => Date.now());
  const [memberCount, setMemberCount] = useState(isMultiplayer ? 1 : 2);

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(XP_KEY) || "0");
      if (Number.isFinite(saved) && saved >= 0) setXp(saved);
    } catch {
      // ignore
    }
  }, []);

  const fetchState = useCallback(async () => {
    if (!multiplayer) return;
    try {
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/memory?token=${encodeURIComponent(multiplayer.inviteToken)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.memoryState) setState(data.memoryState);
      if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
    } catch {
      // ignore transient drop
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
    const onMemory = (payload: { memoryState?: MemoryState; memberCount?: number }) => {
      if (payload?.memoryState) setState(payload.memoryState);
      if (typeof payload?.memberCount === "number") setMemberCount(payload.memberCount);
    };
    socket.on("game:memory", onMemory);
    const id = window.setInterval(fetchState, 5000);
    return () => {
      socket.off("game:memory", onMemory);
      window.clearInterval(id);
    };
  }, [multiplayer, fetchState]);

  const sendAction = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!multiplayer) return;
      try {
        const res = await apiFetch(
          `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/memory`,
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
        if (data.memoryState) setState(data.memoryState);
        if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
      } catch {
        // ignore transient drop
      }
    },
    [multiplayer]
  );

  // Tick timer & peek expiry
  useEffect(() => {
    if (state.phase !== "playing") return;
    const id = window.setInterval(() => {
      setNowTs(Date.now());
      if (!isMultiplayer && state.timeLeftSec !== null) {
        setState((prev) => {
          if (prev.phase !== "playing" || prev.timeLeftSec === null) return prev;
          if (prev.timeLeftSec <= 1) {
            return {
              ...prev,
              timeLeftSec: 0,
              phase: "finished",
              failReason: "Time's up!",
              winnerSlot: prev.players[0].score >= prev.players[1].score ? 0 : 1,
              message: "Time's up — final scores locked!",
            };
          }
          return { ...prev, timeLeftSec: prev.timeLeftSec - 1 };
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [state.phase, state.timeLeftSec, isMultiplayer]);

  // Auto flip back mismatched pair after 720ms
  useEffect(() => {
    if (!state.pendingMismatch) return;
    const timer = window.setTimeout(() => {
      if (isMultiplayer) {
        sendAction({ action: "resolve" });
      } else {
        setState((prev) => applyMemoryResolveMismatch(prev));
      }
    }, 720);
    return () => window.clearTimeout(timer);
  }, [state.pendingMismatch, isMultiplayer, sendAction]);

  // Award XP once per finished game
  useEffect(() => {
    if (state.phase !== "finished" || state.seq === awardedSeq) return;
    setAwardedSeq(state.seq);
    const challengeBonus =
      state.challengeStatus === "completed"
        ? CHALLENGES.find((c) => c.id === state.challengeId)?.rewardXp ?? 0
        : 0;
    const gained = 40 + (state.players[0].pairs + state.players[1].pairs) * 5 + challengeBonus;
    setXp((prev) => {
      const next = prev + gained;
      try {
        localStorage.setItem(XP_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [state.phase, state.seq, state.challengeStatus, state.challengeId, state.players, awardedSeq]);

  const levelInfo = getLevelFromXp(xp);
  const cfg = DIFFICULTY_CONFIGS[state.difficulty];
  const isPeeking = Boolean(state.peekUntil && nowTs < state.peekUntil);
  const currentSlot: 0 | 1 =
    isMultiplayer && multiplayer ? multiplayer.mySlot : state.activeSlot;
  const canAct =
    state.phase === "playing" &&
    !state.pendingMismatch &&
    (state.mode !== "turns" || !isMultiplayer || multiplayer!.mySlot === state.activeSlot);

  const updateConfig = (patch: Record<string, unknown>) => {
    if (isMultiplayer) {
      sendAction({ action: "config", ...patch });
    } else {
      setState((prev) => {
        const diff = (patch.difficulty as MemoryDifficulty) ?? prev.difficulty;
        return {
          ...prev,
          difficulty: diff,
          mode: (patch.mode as MemoryMode) ?? prev.mode,
          theme: (patch.theme as MemoryThemeId) ?? prev.theme,
          challengeId: (patch.challengeId as string) ?? prev.challengeId,
          specialCards:
            typeof patch.specialCards === "boolean"
              ? patch.specialCards
              : patch.difficulty
                ? DIFFICULTY_CONFIGS[diff].defaultSpecial
                : prev.specialCards,
          timeLeftSec: DIFFICULTY_CONFIGS[diff].timeLimitSec,
        };
      });
    }
  };

  const handleStart = () => {
    if (isMultiplayer) sendAction({ action: "start" });
    else setState((prev) => applyMemoryStart(prev));
  };

  const handleFlip = (cardId: number) => {
    if (!canAct) return;
    if (isMultiplayer) sendAction({ action: "flip", cardId });
    else setState((prev) => applyMemoryFlip(prev, prev.activeSlot, cardId));
  };

  const handlePowerUp = (powerUp: PowerUpId) => {
    if (state.phase !== "playing") return;
    if (isMultiplayer) sendAction({ action: "powerup", powerUp });
    else setState((prev) => applyMemoryPowerUp(prev, prev.activeSlot, powerUp));
  };

  const handleNextDifficulty = () => {
    const order: MemoryDifficulty[] = ["easy", "medium", "hard", "expert"];
    const idx = order.indexOf(state.difficulty);
    const next = order[Math.min(order.length - 1, idx + 1)];
    updateConfig({ difficulty: next });
    setTimeout(handleStart, 60);
  };

  /* ---------------- PHASE 1: SETUP ---------------- */
  if (state.phase === "setup") {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        {/* Level / Progression Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sand bg-warm-ivory/80 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#C91670] text-pure-white">
              <Star className="h-4 w-4 fill-current" />
            </span>
            <div>
              <p className="text-xs font-semibold text-espresso">
                Level {levelInfo.level} · {levelInfo.title}
              </p>
              <p className="text-[11px] text-muted-brown">{xp} XP earned</p>
            </div>
          </div>
          <div className="w-full sm:w-44 h-2 rounded-full bg-sand/60 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#C91670] transition-all duration-500"
              style={{ width: `${levelInfo.pct}%` }}
            />
          </div>
        </div>

        {/* Mode */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
            Game Mode
          </p>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: "turns", title: "Take Turns", desc: "Classic alternating" },
                { id: "race", title: "Race Together", desc: "Shared board sprint" },
                { id: "head2head", title: "Head-to-Head", desc: "Matched score duel" },
              ] as const
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => updateConfig({ mode: m.id })}
                className={cn(
                  "rounded-2xl border p-3.5 text-left transition cursor-pointer",
                  state.mode === m.id
                    ? "border-[#C91670] bg-[#F5D5E5]/55"
                    : "border-sand bg-warm-ivory/60 hover:border-espresso/40"
                )}
              >
                <p className="text-xs sm:text-sm font-semibold text-espresso">{m.title}</p>
                <p className="mt-0.5 text-[10px] sm:text-[11px] text-muted-brown">{m.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Difficulty */}
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
            Difficulty
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {(Object.keys(DIFFICULTY_CONFIGS) as MemoryDifficulty[]).map((d) => {
              const info = DIFFICULTY_CONFIGS[d];
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => updateConfig({ difficulty: d })}
                  className={cn(
                    "rounded-2xl border p-3.5 text-left transition cursor-pointer",
                    state.difficulty === d
                      ? "border-[#C91670] bg-[#F5D5E5]/55"
                      : "border-sand bg-warm-ivory/60 hover:border-espresso/40"
                  )}
                >
                  <p className="text-sm font-semibold text-espresso">{info.label}</p>
                  <p className="mt-0.5 text-[10px] text-muted-brown">{info.subtitle}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Theme & Challenge */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
              Card Theme
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(MEMORY_THEMES) as MemoryThemeId[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => updateConfig({ theme: t })}
                  className={cn(
                    "rounded-xl border px-3 py-2 text-xs font-semibold transition cursor-pointer",
                    state.theme === t
                      ? "border-espresso bg-espresso text-warm-ivory"
                      : "border-sand bg-pure-white text-espresso hover:border-espresso/40"
                  )}
                >
                  {MEMORY_THEMES[t].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
              Challenge Mission
            </p>
            <select
              value={state.challengeId}
              onChange={(e) => updateConfig({ challengeId: e.target.value })}
              className="w-full rounded-xl border border-sand bg-pure-white px-3.5 py-2.5 text-xs font-semibold text-espresso focus:outline-none focus:border-[#C91670]"
            >
              {CHALLENGES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title} {c.rewardXp > 0 ? `(+${c.rewardXp} XP)` : ""}
                </option>
              ))}
            </select>
            <label className="flex items-center gap-2 text-xs text-muted-brown pt-1 cursor-pointer">
              <input
                type="checkbox"
                checked={state.specialCards}
                onChange={(e) => updateConfig({ specialCards: e.target.checked })}
                className="accent-[#C91670]"
              />
              Include special cards (Golden 2×, Heart bonus, Time +8s)
            </label>
          </div>
        </div>

        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={handleStart}
            className="rounded-full bg-[#C91670] px-10 py-3.5 text-sm font-semibold text-pure-white shadow-[0_12px_28px_-12px_rgba(201,22,112,0.7)] transition hover:bg-[#A6115B] cursor-pointer"
          >
            Start Memory Challenge
          </button>
        </div>
      </div>
    );
  }

  const activeChallenge = CHALLENGES.find((c) => c.id === state.challengeId);
  const myStats = state.players[currentSlot];

  /* ---------------- PHASE 2 & 3: LIVE BOARD + RESULTS ---------------- */
  return (
    <div className="space-y-5">
      {/* Status + Timer + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#F5D5E5] px-4 py-1.5 text-xs font-semibold text-espresso">
            {isMultiplayer && memberCount < 2
              ? "Waiting for partner to join…"
              : state.message}
          </span>
          {state.timeLeftSec !== null && (
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-3 py-1.5 font-mono text-xs font-semibold tabular-nums",
                state.timeLeftSec <= 20
                  ? "bg-[#C91670] text-pure-white animate-pulse"
                  : "bg-soft-nude text-espresso"
              )}
            >
              <Clock className="h-3.5 w-3.5" />
              {state.timeLeftSec}s
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              isMultiplayer
                ? sendAction({ action: "setup" })
                : setState((prev) =>
                    createInitialMemoryState(prev.players[0].name, prev.players[1].name)
                  )
            }
            aria-label="Game setup"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso hover:border-[#C91670] cursor-pointer"
          >
            <Settings2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleStart}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-[#C91670] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {/* Challenge Banner */}
      {activeChallenge && activeChallenge.id !== "none" && (
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-xs",
            state.challengeStatus === "completed"
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : state.challengeStatus === "failed"
                ? "border-[#C91670]/45 bg-[#F5D5E5]/60 text-espresso"
                : "border-sand bg-warm-ivory/80 text-muted-brown"
          )}
        >
          <span>
            <strong className="text-espresso">{activeChallenge.title}:</strong>{" "}
            {activeChallenge.objective}
          </span>
          <span className="font-semibold uppercase tracking-[0.12em]">
            {state.challengeStatus}
          </span>
        </div>
      )}

      {/* Player Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {([0, 1] as const).map((slot) => {
          const p = state.players[slot];
          const active =
            state.phase === "playing" &&
            (state.mode !== "turns" || state.activeSlot === slot);
          const acc = p.moves > 0 ? Math.round((p.pairs / p.moves) * 100) : 100;
          const isMe = isMultiplayer && multiplayer?.mySlot === slot;

          return (
            <div
              key={slot}
              className={cn(
                "flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-all",
                active
                  ? slot === 0
                    ? "border-[#C91670] bg-pure-white shadow-[0_10px_24px_-14px_rgba(201,22,112,0.5)]"
                    : "border-[#29C8D6] bg-pure-white shadow-[0_10px_24px_-14px_rgba(41,200,214,0.5)]"
                  : "border-sand/80 bg-warm-ivory/65"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-pure-white",
                    slot === 0 ? "bg-[#C91670]" : "bg-[#29C8D6]"
                  )}
                >
                  {p.name.slice(0, 1).toUpperCase()}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-espresso">
                    {p.name} {isMe ? "(You)" : ""}
                  </p>
                  <p className="flex items-center gap-2 text-[11px] text-muted-brown">
                    <span>{p.pairs} pairs</span>
                    <span>·</span>
                    <span>{acc}% acc</span>
                    {p.streak >= 2 && (
                      <span className="inline-flex items-center gap-0.5 font-semibold text-[#C91670]">
                        <Flame className="h-3 w-3" />
                        {p.streak}
                      </span>
                    )}
                  </p>
                </div>
              </div>
              <span className="font-display text-2xl font-semibold text-espresso tabular-nums">
                {p.score}
              </span>
            </div>
          );
        })}
      </div>

      {/* Power-Ups Bar */}
      {state.phase === "playing" && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          {POWER_UP_META.map((pu) => {
            const Icon = pu.icon;
            const left = myStats.powerUps[pu.id];
            return (
              <button
                key={pu.id}
                type="button"
                disabled={left <= 0}
                onClick={() => handlePowerUp(pu.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                  left > 0
                    ? "border-sand bg-pure-white text-espresso hover:border-[#C91670] hover:text-[#C91670] cursor-pointer"
                    : "border-sand/50 bg-ivory-deep/50 text-muted-brown/50 cursor-not-allowed"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{pu.label}</span>
                <span className="font-mono text-[10px] opacity-70">({left})</span>
              </button>
            );
          })}
        </div>
      )}

      {/* 3D Flip Card Grid */}
      <div
        className="mx-auto grid w-full max-w-2xl gap-2.5 sm:gap-3"
        style={{
          gridTemplateColumns: `repeat(${cfg.cols}, minmax(0, 1fr))`,
          perspective: "1000px",
        }}
      >
        {state.cards.map((card) => {
          const isFaceUp =
            card.matched ||
            state.flipped.includes(card.id) ||
            isPeeking ||
            state.luckyCardId === card.id;
          const justMatched = state.lastMatchCards.includes(card.id);
          const showPop =
            state.lastPointsPop && state.lastPointsPop.cards.includes(card.id);

          return (
            <button
              key={card.id}
              type="button"
              disabled={!canAct || card.matched || isFaceUp}
              onClick={() => handleFlip(card.id)}
              aria-label={isFaceUp ? `Card ${card.icon}` : "Hidden memory card"}
              className={cn(
                "relative aspect-square w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C91670]",
                !card.matched && canAct && !isFaceUp ? "cursor-pointer" : "cursor-default"
              )}
              style={{ transformStyle: "preserve-3d" }}
            >
              <motion.div
                animate={{ rotateY: isFaceUp ? 180 : 0 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full w-full"
                style={{ transformStyle: "preserve-3d" }}
              >
                {/* Card Back (Deep Espresso with NEARLI subtle mark) */}
                <div
                  className="absolute inset-0 flex items-center justify-center rounded-2xl border border-espresso/20 bg-gradient-to-br from-[#3B302A] to-espresso shadow-sm"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <span className="text-[#E98AB8]/70 text-lg sm:text-xl">✦</span>
                </div>

                {/* Card Face */}
                <div
                  className={cn(
                    "absolute inset-0 flex flex-col items-center justify-center rounded-2xl border-2 text-2xl sm:text-3xl shadow-sm transition-colors",
                    card.matched
                      ? "border-[#C91670] bg-[#F5D5E5]/65 shadow-[0_0_18px_-4px_rgba(201,22,112,0.5)]"
                      : card.special === "golden"
                        ? "border-amber-400 bg-amber-50"
                        : card.special === "heart"
                          ? "border-[#C91670]/60 bg-[#FBF2F6]"
                          : "border-sand bg-pure-white"
                  )}
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <span>{card.icon}</span>
                  {card.special !== "none" && (
                    <span className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-[#C91670]">
                      {card.special === "golden"
                        ? "2×"
                        : card.special === "heart"
                          ? "+80"
                          : "+8s"}
                    </span>
                  )}
                </div>
              </motion.div>

              {/* Floating +points pop on match */}
              {showPop && justMatched && (
                <motion.span
                  key={state.lastPointsPop!.seq}
                  initial={{ opacity: 1, y: 0, scale: 0.9 }}
                  animate={{ opacity: 0, y: -26, scale: 1.15 }}
                  transition={{ duration: 0.85, ease: "easeOut" }}
                  className="pointer-events-none absolute -top-2 left-1/2 z-30 -translate-x-1/2 rounded-full bg-[#C91670] px-2 py-0.5 text-[10px] font-bold text-pure-white shadow-sm"
                >
                  +{state.lastPointsPop!.points}
                </motion.span>
              )}
            </button>
          );
        })}
      </div>

      {/* Results Overlay Card */}
      <AnimatePresence>
        {state.phase === "finished" && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mx-auto max-w-lg rounded-3xl border-2 border-[#C91670]/45 bg-pure-white p-7 text-center shadow-editorial space-y-4"
          >
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F5D5E5] text-[#C91670]">
              <Trophy className="h-6 w-6" />
            </span>
            <h3 className="font-display text-3xl font-semibold text-espresso">
              {state.message}
            </h3>
            <p className="text-xs text-muted-brown">
              {state.players[0].name}: {state.players[0].score} pts ({state.players[0].pairs} pairs) ·{" "}
              {state.players[1].name}: {state.players[1].score} pts ({state.players[1].pairs} pairs)
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleStart}
                className="rounded-full bg-[#C91670] px-6 py-2.5 text-sm font-semibold text-pure-white hover:bg-[#A6115B] cursor-pointer"
              >
                Play Again
              </button>
              {state.difficulty !== "expert" && (
                <button
                  type="button"
                  onClick={handleNextDifficulty}
                  className="rounded-full border border-espresso px-5 py-2.5 text-xs font-semibold text-espresso hover:bg-soft-nude cursor-pointer"
                >
                  Increase Difficulty
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
