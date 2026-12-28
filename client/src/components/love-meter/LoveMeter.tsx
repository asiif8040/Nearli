"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Award, ChevronUp, Loader2, RefreshCw, Sparkles, X } from "lucide-react";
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

const HEART_PATH =
  "M20 33.5C19.3 33 5 22.8 5 12.6C5 7.5 9.1 3.5 14.1 3.5C16.9 3.5 19.2 4.8 20 6.8C20.8 4.8 23.1 3.5 25.9 3.5C30.9 3.5 35 7.5 35 12.6C35 22.8 20.7 33 20 33.5Z";

function HeartLiquidIcon({
  percentage,
  reducedMotion,
}: {
  percentage: number;
  reducedMotion: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const clipId = `nearli-heart-clip-${uid}`;
  const clamped = Math.min(100, Math.max(0, percentage));
  // Heart spans roughly y=3.5 (top) to y=33.5 (bottom tip)
  const fillY = 33.5 - (clamped / 100) * 30;

  return (
    <svg
      viewBox="0 0 40 36"
      className="h-9 w-9 shrink-0 drop-shadow-[0_4px_10px_rgba(201,22,112,0.28)]"
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={HEART_PATH} />
        </clipPath>
      </defs>

      {/* Heart interior base */}
      <path d={HEART_PATH} fill="#FDF2F6" />

      {/* Liquid fill constrained inside heart clipPath */}
      <g clipPath={`url(#${clipId})`}>
        <motion.g
          data-testid="love-meter-liquid-fill"
          data-percentage={clamped}
          initial={false}
          animate={{ y: fillY }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 90, damping: 18 }
          }
        >
          {/* Back dusty-rose wave */}
          <motion.path
            d="M-20 0 Q-10 -2.5 0 0 T20 0 T40 0 T60 0 V40 H-20 Z"
            fill="#E98AB8"
            opacity={0.7}
            animate={
              reducedMotion || clamped === 0 || clamped === 100
                ? { x: 0 }
                : { x: [0, -20] }
            }
            transition={{
              duration: 3.6,
              repeat: Infinity,
              ease: "linear",
            }}
          />
          {/* Front NEARLI pink wave */}
          <motion.path
            d="M-20 0.8 Q-10 3 0 0.8 T20 0.8 T40 0.8 T60 0.8 V40 H-20 Z"
            fill="#C91670"
            animate={
              reducedMotion || clamped === 0 || clamped === 100
                ? { x: 0 }
                : { x: [-20, 0] }
            }
            transition={{
              duration: 2.8,
              repeat: Infinity,
              ease: "linear",
            }}
          />
          {/* Subtle rising bubbles */}
          {!reducedMotion && clamped > 15 && (
            <>
              <motion.circle
                cx="15"
                cy="12"
                r="1.1"
                fill="#FFFFFF"
                opacity={0.55}
                animate={{ cy: [16, 4], opacity: [0, 0.65, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
              />
              <motion.circle
                cx="24"
                cy="15"
                r="0.9"
                fill="#FFFFFF"
                opacity={0.5}
                animate={{ cy: [19, 6], opacity: [0, 0.55, 0] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: "easeOut", delay: 1.1 }}
              />
            </>
          )}
        </motion.g>
      </g>

      {/* Crisp heart outline */}
      <path
        d={HEART_PATH}
        fill="none"
        stroke="#C91670"
        strokeOpacity={0.75}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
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
    if (initialMeter) {
      setMeter(initialMeter);
    }
  }, [initialMeter]);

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
        <HeartLiquidIcon percentage={pct} reducedMotion={prefersReducedMotion} />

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
