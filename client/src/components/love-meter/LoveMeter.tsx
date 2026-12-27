"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, ChevronUp, Heart, Loader2, RefreshCw, Sparkles, X } from "lucide-react";
import { useRoomSession } from "@/components/room/RoomSessionContext";
import { apiFetch, parseApiJson } from "@/lib/apiClient";
import { getRoomSocket } from "@/lib/socketClient";
import { cn } from "@/lib/utils";

export interface LoveMeterBadge {
  id: string;
  title: string;
  description: string;
  unlockedAt: string;
}

export interface LoveMeterActivityEvent {
  id: string;
  eventType: string;
  sourceActivity: string;
  label: string;
  pointsAwarded: number;
  createdAt: string;
}

export interface LoveMeterSummary {
  coupleId: string;
  totalPoints: number;
  currentLevel: number;
  levelTitle: string;
  levelPercentage: number;
  pointsIntoLevel: number;
  pointsToNextLevel: number | null;
  nextLevelTitle: string | null;
  isMaxLevel: boolean;
  lifetimeBonusPoints: number;
  unlockedBadges: LoveMeterBadge[];
  recentEvents: LoveMeterActivityEvent[];
}

export interface LoveMeterProps {
  initialMeter?: LoveMeterSummary | null;
  forceVisible?: boolean;
}

export function LoveMeter({ initialMeter = null, forceVisible = false }: LoveMeterProps) {
  const { session, hydrated } = useRoomSession();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [meter, setMeter] = useState<LoveMeterSummary | null>(initialMeter);
  const meterRef = useRef<LoveMeterSummary | null>(initialMeter);
  meterRef.current = meter;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const [recentDelta, setRecentDelta] = useState<number | null>(null);
  const [milestoneBanner, setMilestoneBanner] = useState<{
    level: number;
    title: string;
    message: string;
  } | null>(null);

  const fetchMeter = useCallback(async () => {
    if (!session?.code || !session?.inviteToken || !session?.memberId) return;
    if (!meterRef.current) setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams({
        token: session.inviteToken,
        memberId: session.memberId,
      });
      const res = await apiFetch(
        `/api/rooms/${encodeURIComponent(session.code)}/love-meter?${qs.toString()}`,
        { cache: "no-store" }
      );
      const { data } = await parseApiJson<{ meter?: LoveMeterSummary; error?: string }>(res);
      if (res.ok && data?.meter) {
        setMeter(data.meter);
      } else if (!res.ok) {
        setError(data?.error || "Could not load Love Meter.");
      }
    } catch {
      setError("Connection issue while loading Love Meter.");
    } finally {
      setLoading(false);
    }
  }, [session?.code, session?.inviteToken, session?.memberId]);

  useEffect(() => {
    if (!hydrated || !session?.code) {
      if (!initialMeter) setMeter(null);
      return;
    }
    void fetchMeter();
  }, [hydrated, session?.code, session?.memberId, fetchMeter, initialMeter]);

  useEffect(() => {
    if (!session?.code || !session?.inviteToken || !session?.memberId) return;

    const socket = getRoomSocket({
      roomCode: session.code,
      token: session.inviteToken,
      memberId: session.memberId,
    });

    const onUpdated = (payload: {
      meter?: LoveMeterSummary;
      awardedEvent?: { pointsAwarded?: number };
      milestoneUnlocked?: { level: number; title: string; message: string } | null;
    }) => {
      if (payload?.meter) {
        setMeter(payload.meter);
        setError(null);
      }
      if (payload?.awardedEvent?.pointsAwarded) {
        setRecentDelta(payload.awardedEvent.pointsAwarded);
        window.setTimeout(() => setRecentDelta(null), 3200);
      }
      if (payload?.milestoneUnlocked) {
        setMilestoneBanner(payload.milestoneUnlocked);
        window.setTimeout(() => setMilestoneBanner(null), 6000);
      }
    };

    const onLocalRefresh = () => {
      void fetchMeter();
    };

    socket.on("love-meter:updated", onUpdated);
    window.addEventListener("nearli:love-meter-refresh", onLocalRefresh);

    return () => {
      socket.off("love-meter:updated", onUpdated);
      window.removeEventListener("nearli:love-meter-refresh", onLocalRefresh);
    };
  }, [session?.code, session?.inviteToken, session?.memberId, fetchMeter]);

  if (!forceVisible && (!hydrated || !session?.code)) {
    return null;
  }

  const pct = meter?.levelPercentage ?? 0;
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (pct / 100) * circumference;

  return (
    <div className="fixed bottom-4 left-4 z-40 sm:bottom-6 sm:left-6 print:hidden">
      {/* Milestone Celebration Toast */}
      <AnimatePresence>
        {milestoneBanner && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 6 }}
            className="mb-2.5 max-w-[290px] rounded-2xl border border-[#E98AB8] bg-[#FFFDF9] p-3.5 shadow-xl"
          >
            <div className="flex items-start gap-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#C91670] text-pure-white">
                <Sparkles className="h-4 w-4" />
              </span>
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-[#C91670]">
                  Level {milestoneBanner.level} Unlocked · {milestoneBanner.title}
                </p>
                <p className="text-muted-brown leading-snug">{milestoneBanner.message}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Love Meter Panel */}
      <AnimatePresence>
        {expanded && (
          <motion.section
            aria-label="Shared Love Meter details"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? undefined : { opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[calc(100vw-2rem)] max-w-[360px] rounded-[28px] border border-sand bg-[#FFFDF9] p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#C91670]">
                  NEARLI Love Meter
                </p>
                <h3 className="font-display text-xl font-medium text-espresso">
                  {meter ? `Level ${meter.currentLevel} · ${meter.levelTitle}` : "Shared Progress"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setExpanded(false)}
                aria-label="Close Love Meter panel"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-sand bg-pure-white text-espresso hover:border-[#C91670]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loading && !meter && (
              <div className="flex items-center gap-2 py-4 text-xs text-muted-brown">
                <Loader2 className="h-4 w-4 animate-spin text-[#C91670]" />
                <span>Syncing your shared progress...</span>
              </div>
            )}

            {error && !meter && (
              <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 flex items-center justify-between gap-2">
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => void fetchMeter()}
                  className="inline-flex items-center gap-1 font-semibold text-[#C91670]"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              </div>
            )}

            {meter && (
              <>
                {/* Progress Bar & Points */}
                <div className="rounded-2xl border border-[#E98AB8]/55 bg-[#FDF5F8]/70 p-4 space-y-2.5">
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-2xl font-semibold text-[#C91670]">
                      {meter.levelPercentage}%
                    </span>
                    <span className="text-xs font-semibold text-espresso">
                      {meter.totalPoints.toLocaleString()} total pts
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-pure-white border border-[#E98AB8]/40">
                    <div
                      className="h-full rounded-full bg-[#C91670] transition-all duration-500"
                      style={{ width: `${meter.levelPercentage}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-brown">
                    {meter.isMaxLevel
                      ? `Forever Together unlocked (+${meter.lifetimeBonusPoints.toLocaleString()} ongoing lifetime pts)`
                      : `${meter.pointsToNextLevel?.toLocaleString()} pts to ${meter.nextLevelTitle}`}
                  </p>
                </div>

                {/* Badges */}
                {meter.unlockedBadges.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-brown">
                      Earned Milestones
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {meter.unlockedBadges.map((badge) => (
                        <span
                          key={badge.id}
                          title={badge.description}
                          className="inline-flex items-center gap-1 rounded-full border border-[#E98AB8]/70 bg-[#FDF5F8] px-2.5 py-1 text-[11px] font-semibold text-[#C91670]"
                        >
                          <Award className="h-3 w-3" />
                          {badge.title}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recent Shared History */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-brown">
                    Recent Shared Moments
                  </p>
                  {meter.recentEvents.length === 0 ? (
                    <p className="text-xs text-muted-brown italic">
                      Finish a game, complete a chapter, or save a memory together to grow your meter.
                    </p>
                  ) : (
                    <ul className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                      {meter.recentEvents.slice(0, 6).map((ev) => (
                        <li
                          key={ev.id}
                          className="flex items-center justify-between gap-2 rounded-xl border border-sand/70 bg-pure-white px-3 py-2 text-[11px]"
                        >
                          <span className="text-espresso truncate">{ev.label}</span>
                          <span className="shrink-0 font-semibold text-[#C91670]">
                            +{ev.pointsAwarded}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <p className="text-[10px] leading-relaxed text-muted-brown border-t border-sand/60 pt-2.5">
                  The Love Meter represents shared activity on NEARLI, not a measurement of how much two people love each other.
                </p>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>

      {/* Compact Floating Pill */}
      <motion.button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
        aria-label="Toggle shared Love Meter"
        whileHover={prefersReducedMotion ? undefined : { y: -2, scale: 1.02 }}
        whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
        className={cn(
          "group flex items-center gap-2.5 rounded-full border border-[#E98AB8]/85 bg-[#FFFDF9]/95 px-3.5 py-2 shadow-[0_14px_34px_-12px_rgba(201,22,112,0.52)] backdrop-blur-md transition-colors hover:border-[#C91670]"
        )}
      >
        <div className="relative flex h-8 w-8 items-center justify-center">
          <svg className="h-8 w-8 -rotate-90" viewBox="0 0 36 36" aria-hidden="true">
            <circle
              cx="18"
              cy="18"
              r={radius}
              fill="none"
              stroke="#F5D5E5"
              strokeWidth="3"
            />
            <circle
              cx="18"
              cy="18"
              r={radius}
              fill="none"
              stroke="#C91670"
              strokeWidth="3"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              className="transition-all duration-500"
            />
          </svg>
          <Heart className="absolute h-3.5 w-3.5 text-[#C91670] fill-current transition-transform duration-200 group-hover:scale-110" />
        </div>

        <div className="text-left leading-tight">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#C91670]">
            {meter ? `Lv.${meter.currentLevel} ${meter.levelTitle}` : "Love Meter"}
          </p>
          <p className="font-display text-xs font-semibold text-espresso">
            {meter ? `${meter.levelPercentage}% · ${meter.totalPoints} pts` : "Loading…"}
          </p>
        </div>

        {recentDelta !== null && (
          <span className="rounded-full bg-[#C91670] px-2 py-0.5 text-[10px] font-bold text-pure-white">
            +{recentDelta}
          </span>
        )}

        <ChevronUp
          className={cn(
            "h-3.5 w-3.5 text-muted-brown transition-transform",
            expanded && "rotate-180"
          )}
        />
      </motion.button>
    </div>
  );
}
