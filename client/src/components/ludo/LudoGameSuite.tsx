"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw, Volume2, VolumeX, Info } from "lucide-react";
import {
  LUDO_COLORS,
  applyConfirmPlayer,
  applyMoveToken,
  applyRollDice,
  applySelectColor,
  createInitialLudoState,
  rollUnbiasedDie,
  type LudoColor,
  type LudoGameState,
  type LudoMoveRecord,
} from "@/lib/ludoEngine";
import { LudoBoard } from "./LudoBoard";
import { LudoDice } from "./LudoDice";
import { PlayerSetup } from "./PlayerSetup";
import { PlayerStatus } from "./PlayerStatus";
import { GameResult } from "./GameResult";
import { apiFetch } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";

export interface LudoMultiplayerProps {
  roomCode: string;
  inviteToken: string;
  memberId: string;
  mySlot: 0 | 1;
}

export function LudoGameSuite({
  multiplayer,
}: {
  multiplayer?: LudoMultiplayerProps;
}) {
  const isMultiplayer = Boolean(multiplayer);
  const [state, setState] = useState<LudoGameState>(() =>
    createInitialLudoState("Player 1", "Player 2")
  );
  const [rolling, setRolling] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [memberCount, setMemberCount] = useState(isMultiplayer ? 1 : 2);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Block-by-block hopping animation state (keeps UI strictly decoupled from rules)
  const [animOverride, setAnimOverride] = useState<{
    slot: 0 | 1;
    tokenIndex: number;
    step: number;
  } | null>(null);
  const [hoppingKey, setHoppingKey] = useState<string | null>(null);
  const [hopBurst, setHopBurst] = useState<"hop" | "land" | "capture" | "home" | null>(null);
  const [celebratingKey, setCelebratingKey] = useState<string | null>(null);
  const lastSeqRef = useRef<number>(0);
  const animTimerRef = useRef<number[]>([]);

  const clearAnimTimers = () => {
    animTimerRef.current.forEach((id) => window.clearTimeout(id));
    animTimerRef.current = [];
  };

  useEffect(() => () => clearAnimTimers(), []);

  const playMoveSequence = useCallback((move: LudoMoveRecord) => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || move.path.length === 0) return;

    clearAnimTimers();
    const key = `${move.slot}-${move.tokenIndex}`;
    const stepMs = window.innerWidth < 640 ? 175 : 210;

    setHoppingKey(key);
    setAnimOverride({ slot: move.slot, tokenIndex: move.tokenIndex, step: move.fromStep });

    move.path.forEach((stepVal, idx) => {
      const isLast = idx === move.path.length - 1;
      const t = window.setTimeout(() => {
        setAnimOverride({ slot: move.slot, tokenIndex: move.tokenIndex, step: stepVal });
        setHopBurst(isLast ? "land" : "hop");
      }, idx * stepMs + 20);
      animTimerRef.current.push(t);
    });

    const totalMs = move.path.length * stepMs + 140;
    const doneTimer = window.setTimeout(() => {
      setAnimOverride(null);
      setHoppingKey(null);
      if (move.captured) {
        setCelebratingKey(`${move.captured.slot}-${move.captured.tokenIndex}`);
        setHopBurst("capture");
      } else if (move.reachedHome) {
        setCelebratingKey(key);
        setHopBurst("home");
      } else {
        setHopBurst(null);
      }
      const clearBurst = window.setTimeout(() => {
        setCelebratingKey(null);
        setHopBurst(null);
      }, 650);
      animTimerRef.current.push(clearBurst);
    }, totalMs);
    animTimerRef.current.push(doneTimer);
  }, []);

  // Trigger hopping animation whenever a new validated move arrives (local OR multiplayer!)
  useEffect(() => {
    const mv = state.lastMove;
    if (!mv) {
      lastSeqRef.current = 0;
      return;
    }
    if (mv.seq > lastSeqRef.current) {
      lastSeqRef.current = mv.seq;
      playMoveSequence(mv);
    }
  }, [state.lastMove, playMoveSequence]);

  const fetchServerState = useCallback(async () => {
    if (!multiplayer) return;
    try {
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/ludo?token=${encodeURIComponent(multiplayer.inviteToken)}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      if (data.ludoState) setState(data.ludoState);
      if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
      setSyncError(null);
    } catch {
      setSyncError("Reconnecting to room…");
    }
  }, [multiplayer]);

  // Real-time Socket.IO sync + gentle fallback poll inside private rooms
  useEffect(() => {
    if (!multiplayer) return;
    fetchServerState();
    const socket = getRoomSocket({
      roomCode: multiplayer.roomCode,
      token: multiplayer.inviteToken,
      memberId: multiplayer.memberId,
    });
    const onLudo = (payload: { ludoState?: LudoGameState; memberCount?: number }) => {
      if (payload?.ludoState) setState(payload.ludoState);
      if (typeof payload?.memberCount === "number") setMemberCount(payload.memberCount);
      setSyncError(null);
    };
    socket.on("game:ludo", onLudo);
    const id = window.setInterval(fetchServerState, 5000);
    return () => {
      socket.off("game:ludo", onLudo);
      window.clearInterval(id);
    };
  }, [multiplayer, fetchServerState]);

  const sendAction = async (payload: Record<string, unknown>) => {
    if (!multiplayer) return null;
    try {
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(multiplayer.roomCode)}/ludo`,
        {
          method: "POST",
          body: JSON.stringify({
            token: multiplayer.inviteToken,
            memberId: multiplayer.memberId,
            ...payload,
          }),
        }
      );
      if (!res.ok) return null;
      const data = await res.json();
      if (data.ludoState) setState(data.ludoState);
      if (typeof data.memberCount === "number") setMemberCount(data.memberCount);
      setSyncError(null);
      return data.ludoState as LudoGameState;
    } catch {
      setSyncError("Network hiccup — retrying…");
      return null;
    }
  };

  const handleSelectColor = (slot: 0 | 1, color: LudoColor) => {
    if (isMultiplayer) {
      sendAction({ action: "select-color", color });
    } else {
      setState((prev) => applySelectColor(prev, slot, color));
    }
  };

  const handleConfirm = (slot: 0 | 1) => {
    if (isMultiplayer) {
      sendAction({ action: "confirm" });
    } else {
      setState((prev) => applyConfirmPlayer(prev, slot));
    }
  };

  const handleRoll = () => {
    if (rolling || hoppingKey || state.phase !== "playing" || state.hasRolled) return;
    if (isMultiplayer && multiplayer && state.activeSlot !== multiplayer.mySlot) return;

    setRolling(true);
    window.setTimeout(async () => {
      if (isMultiplayer) {
        await sendAction({ action: "roll" });
      } else {
        // Cryptographically secure unbiased roll (rejection sampling, zero Math.random())
        const roll = rollUnbiasedDie();
        setState((prev) => applyRollDice(prev, prev.activeSlot, roll));
      }
      setRolling(false);
    }, 520);
  };

  const handleMoveToken = (slot: 0 | 1, tokenIndex: number) => {
    if (rolling || hoppingKey) return;
    if (isMultiplayer) {
      sendAction({ action: "move", tokenIndex });
    } else {
      setState((prev) => applyMoveToken(prev, slot, tokenIndex));
    }
  };

  const handleRestart = () => {
    clearAnimTimers();
    setAnimOverride(null);
    setHoppingKey(null);
    setCelebratingKey(null);
    setHopBurst(null);
    lastSeqRef.current = 0;
    setRolling(false);
    if (isMultiplayer) {
      sendAction({ action: "restart" });
    } else {
      setState(createInitialLudoState("Player 1", "Player 2"));
    }
  };

  const activePlayer = state.players[state.activeSlot];
  const activeColorMeta = activePlayer.color ? LUDO_COLORS[activePlayer.color] : null;
  const canInteractSlot: 0 | 1 | null = isMultiplayer
    ? multiplayer!.mySlot === state.activeSlot
      ? multiplayer!.mySlot
      : null
    : state.activeSlot;

  const canRoll =
    state.phase === "playing" &&
    !state.hasRolled &&
    !rolling &&
    !hoppingKey &&
    canInteractSlot !== null;

  return (
    <div className="space-y-6">
      {/* Top Status & Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[#F5D5E5] px-4 py-1.5 text-xs font-semibold text-espresso">
            {state.message}
          </span>
          {syncError && (
            <span className="rounded-full bg-amber-50 px-3 py-1 text-[11px] font-medium text-amber-800">
              {syncError}
            </span>
          )}
          {isMultiplayer && memberCount < 2 && (
            <span className="rounded-full bg-soft-nude px-3 py-1 text-[11px] font-medium text-muted-brown">
              Waiting for partner to join room
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? "Unmute dice sound" : "Mute dice sound"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso hover:border-[#C91670]"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => setShowRules((r) => !r)}
            aria-label="Toggle rules"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso hover:border-[#C91670]"
          >
            <Info className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1.5 rounded-full border border-sand bg-pure-white px-4 py-2 text-xs font-semibold text-espresso hover:border-[#C91670]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Restart</span>
          </button>
        </div>
      </div>

      {showRules && (
        <div className="rounded-2xl border border-sand bg-warm-ivory/80 p-4 text-xs leading-relaxed text-muted-brown">
          <strong className="text-espresso">Classic Ludo rules:</strong> Roll a{" "}
          <strong>6</strong> to bring a token out of base. Tap any highlighted token to choose your move. Star &amp; coloured start squares are safe. Landing on an opponent on a non-safe square sends them back to base and grants an extra turn. Rolling a 6 or reaching home grants an extra turn (three 6s in a row forfeits the turn). Exact roll required to enter the centre home.
        </div>
      )}

      {/* PHASE 1: COLOUR SETUP */}
      {state.phase === "setup" && (
        <PlayerSetup
          state={state}
          mySlot={isMultiplayer ? multiplayer!.mySlot : null}
          isMultiplayer={isMultiplayer}
          onSelectColor={handleSelectColor}
          onConfirm={handleConfirm}
        />
      )}

      {/* PHASE 2: LIVE BOARD & 3D DICE */}
      {state.phase === "playing" && (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <LudoBoard
              state={state}
              canInteractSlot={canInteractSlot}
              onSelectToken={handleMoveToken}
              animatingOverride={animOverride}
              hoppingKey={hoppingKey}
              hopBurst={hopBurst}
              celebratingKey={celebratingKey}
            />
          </div>

          <div className="lg:col-span-4 space-y-4">
            <PlayerStatus
              player={state.players[0]}
              active={state.activeSlot === 0}
              isMe={isMultiplayer && multiplayer?.mySlot === 0}
            />
            <PlayerStatus
              player={state.players[1]}
              active={state.activeSlot === 1}
              isMe={isMultiplayer && multiplayer?.mySlot === 1}
            />

            {/* Tappable 3D Dice Panel */}
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-sand bg-warm-ivory/75 p-5 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-brown">
                {canRoll
                  ? `${activePlayer.name} — tap dice`
                  : state.hasRolled
                    ? `Rolled ${state.dice} — pick a token`
                    : `Waiting for ${activePlayer.name}`}
              </p>

              <LudoDice
                value={state.dice}
                rolling={rolling}
                disabled={!canRoll}
                accentColor={activeColorMeta?.fill ?? "#C91670"}
                muted={muted}
                onRoll={handleRoll}
              />

              {state.dice !== null && (
                <p className="font-mono text-xs text-espresso">
                  Last roll: <strong>{state.dice}</strong>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* PHASE 3: WINNER */}
      {state.phase === "finished" && state.winnerSlot !== null && (
        <div className="space-y-6">
          <GameResult
            winner={state.players[state.winnerSlot]}
            rolls={state.rollCount}
            onRestart={handleRestart}
          />
          <LudoBoard
            state={state}
            canInteractSlot={null}
            onSelectToken={() => {}}
          />
        </div>
      )}
    </div>
  );
}
