import type mongoose from "mongoose";
import {
  CoupleLoveMeter,
  LoveMeterEvent,
  type UnlockedBadge,
} from "../models/loveMeter.js";
import { getIO } from "../realtime/socket.js";
import type { RoomRecord } from "./roomRecordStore.js";

export type LoveMeterEventType =
  | "game_completed"
  | "romantic_challenge_completed"
  | "active_shared_play_10m"
  | "virtual_date_completed"
  | "shared_memory_created"
  | "our_future_chapter_completed"
  | "vision_board_saved"
  | "couple_quiz_completed"
  | "return_together_daily";

export interface LoveMeterLevelDef {
  level: number;
  title: string;
  minPoints: number;
  maxPoints: number | null; // null for top level
  badgeId: string;
  badgeDescription: string;
  celebrationMessage: string;
}

export const LOVE_METER_LEVELS: LoveMeterLevelDef[] = [
  {
    level: 1,
    title: "Sweethearts",
    minPoints: 0,
    maxPoints: 999,
    badgeId: "level-1-sweethearts",
    badgeDescription: "Started your shared NEARLI journey together.",
    celebrationMessage: "Every shared moment adds a little warmth to your world.",
  },
  {
    level: 2,
    title: "Lovebirds",
    minPoints: 1000,
    maxPoints: 1999,
    badgeId: "level-2-lovebirds",
    badgeDescription: "Reached 1,000 shared activity points as Lovebirds.",
    celebrationMessage: "1,000 points together — your little rituals are blooming.",
  },
  {
    level: 3,
    title: "Inseparable",
    minPoints: 2000,
    maxPoints: 2999,
    badgeId: "level-3-inseparable",
    badgeDescription: "Reached 2,000 shared activity points as Inseparable.",
    celebrationMessage: "Distance has nothing on how often you show up for each other.",
  },
  {
    level: 4,
    title: "Soulmates",
    minPoints: 3000,
    maxPoints: 3999,
    badgeId: "level-4-soulmates",
    badgeDescription: "Reached 3,000 shared activity points as Soulmates.",
    celebrationMessage: "3,000 points of games, laughter, and keepsake memories.",
  },
  {
    level: 5,
    title: "Forever Together",
    minPoints: 4000,
    maxPoints: null,
    badgeId: "level-5-forever-together",
    badgeDescription: "Reached 4,000+ lifetime points — Forever Together.",
    celebrationMessage: "Top milestone unlocked! Your lifetime meter keeps glowing with every moment.",
  },
];

export const LOVE_METER_POINTS: Record<LoveMeterEventType, number> = {
  game_completed: 20,
  romantic_challenge_completed: 15,
  active_shared_play_10m: 10,
  virtual_date_completed: 30,
  shared_memory_created: 25,
  our_future_chapter_completed: 20,
  vision_board_saved: 35,
  couple_quiz_completed: 15,
  return_together_daily: 15,
};

export const DAILY_TIME_REWARD_CAP = 3; // max 3 x 10m rewards (30 pts) per UTC day
export const ACTIVE_PLAY_INTERVAL_SECONDS = 600; // 10 minutes
export const MAX_HEARTBEAT_STEP_SECONDS = 60; // prevents idle jump after long sleep
export const ONLINE_RECENCY_MS = 90_000;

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
  unlockedBadges: UnlockedBadge[];
  recentEvents: Array<{
    id: string;
    eventType: string;
    sourceActivity: string;
    label: string;
    pointsAwarded: number;
    createdAt: string;
  }>;
}

export function getUtcDayKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function computeLevelProgress(totalPoints: number) {
  const safePoints = Math.max(0, Math.floor(totalPoints));
  let current = LOVE_METER_LEVELS[0];
  for (const lvl of LOVE_METER_LEVELS) {
    if (safePoints >= lvl.minPoints) {
      current = lvl;
    }
  }

  const next = LOVE_METER_LEVELS.find((l) => l.level === current.level + 1) || null;
  if (!next) {
    return {
      currentLevel: current.level,
      levelTitle: current.title,
      levelPercentage: 100,
      pointsIntoLevel: safePoints - current.minPoints,
      pointsToNextLevel: null,
      nextLevelTitle: null,
      isMaxLevel: true,
      lifetimeBonusPoints: safePoints - current.minPoints,
    };
  }

  const span = next.minPoints - current.minPoints;
  const into = safePoints - current.minPoints;
  const pct = Math.min(99, Math.max(0, Math.floor((into / span) * 100)));

  return {
    currentLevel: current.level,
    levelTitle: current.title,
    levelPercentage: pct,
    pointsIntoLevel: into,
    pointsToNextLevel: Math.max(0, next.minPoints - safePoints),
    nextLevelTitle: next.title,
    isMaxLevel: false,
    lifetimeBonusPoints: 0,
  };
}

export function resolveCoupleIdForRoom(room: Pick<RoomRecord, "code" | "coupleId">): string {
  if (room.coupleId && room.coupleId.trim()) {
    return room.coupleId.trim();
  }
  return `room:${room.code.toUpperCase()}`;
}

export async function getLoveMeterSummary(coupleId: string): Promise<LoveMeterSummary> {
  const doc = await CoupleLoveMeter.findOneAndUpdate(
    { coupleId },
    {
      $setOnInsert: {
        coupleId,
        totalPoints: 0,
        currentLevel: 1,
        unlockedBadges: [
          {
            id: LOVE_METER_LEVELS[0].badgeId,
            title: LOVE_METER_LEVELS[0].title,
            description: LOVE_METER_LEVELS[0].badgeDescription,
            unlockedAt: new Date(),
          },
        ],
        activePlaySecondsAccumulated: 0,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  const events = await LoveMeterEvent.find({ coupleId })
    .sort({ createdAt: -1 })
    .limit(15)
    .lean();

  const progress = computeLevelProgress(doc.totalPoints);

  return {
    coupleId,
    totalPoints: doc.totalPoints,
    ...progress,
    unlockedBadges: doc.unlockedBadges || [],
    recentEvents: events.map((ev) => ({
      id: String(ev._id),
      eventType: ev.eventType,
      sourceActivity: ev.sourceActivity,
      label: ev.label,
      pointsAwarded: ev.pointsAwarded,
      createdAt:
        ev.createdAt instanceof Date
          ? ev.createdAt.toISOString()
          : new Date(ev.createdAt).toISOString(),
    })),
  };
}

export interface AwardLoveMeterInput {
  coupleId: string;
  roomCode?: string;
  actorMemberId?: string;
  actorUserId?: mongoose.Types.ObjectId;
  eventType: LoveMeterEventType;
  sourceActivity: string;
  label: string;
  idempotencyKey: string;
  metadata?: Record<string, unknown>;
  nowMs?: number;
}

export interface AwardLoveMeterResult {
  awarded: boolean;
  duplicate?: boolean;
  pointsAwarded: number;
  milestoneUnlocked?: {
    level: number;
    title: string;
    message: string;
  } | null;
  meter: LoveMeterSummary;
}

export async function awardLoveMeterEvent(
  input: AwardLoveMeterInput
): Promise<AwardLoveMeterResult> {
  const points = LOVE_METER_POINTS[input.eventType];
  const nowMs = input.nowMs ?? Date.now();
  const dayKey = getUtcDayKey(nowMs);

  // Enforce daily cap for time-based active play rewards
  if (input.eventType === "active_shared_play_10m") {
    const todayCount = await LoveMeterEvent.countDocuments({
      coupleId: input.coupleId,
      eventType: "active_shared_play_10m",
      dayKey,
    });
    if (todayCount >= DAILY_TIME_REWARD_CAP) {
      const meter = await getLoveMeterSummary(input.coupleId);
      return { awarded: false, pointsAwarded: 0, meter };
    }
  }

  // Enforce once-per-day cap for return-together bonus
  if (input.eventType === "return_together_daily") {
    const existingToday = await LoveMeterEvent.exists({
      coupleId: input.coupleId,
      eventType: "return_together_daily",
      dayKey,
    });
    if (existingToday) {
      const meter = await getLoveMeterSummary(input.coupleId);
      return { awarded: false, duplicate: true, pointsAwarded: 0, meter };
    }
  }

  // Ensure base meter and unique idempotency index exist before atomic insert
  await LoveMeterEvent.init();
  await getLoveMeterSummary(input.coupleId);

  // Idempotent event insert (unique index on idempotencyKey prevents double-awards)
  try {
    await LoveMeterEvent.create({
      coupleId: input.coupleId,
      roomCode: input.roomCode?.toUpperCase(),
      actorMemberId: input.actorMemberId,
      actorUserId: input.actorUserId,
      eventType: input.eventType,
      sourceActivity: input.sourceActivity,
      label: input.label.slice(0, 140),
      pointsAwarded: points,
      idempotencyKey: input.idempotencyKey,
      dayKey,
      metadata: input.metadata || {},
    });
  } catch (err: unknown) {
    const code = (err as { code?: number })?.code;
    if (code === 11000) {
      const meter = await getLoveMeterSummary(input.coupleId);
      return { awarded: false, duplicate: true, pointsAwarded: 0, meter };
    }
    throw err;
  }

  // Atomic points increment
  const updatedDoc = await CoupleLoveMeter.findOneAndUpdate(
    { coupleId: input.coupleId },
    { $inc: { totalPoints: points } },
    { returnDocument: "after" }
  );

  let milestoneUnlocked: AwardLoveMeterResult["milestoneUnlocked"] = null;
  if (updatedDoc) {
    const progress = computeLevelProgress(updatedDoc.totalPoints);
    if (progress.currentLevel > updatedDoc.currentLevel) {
      const existingBadgeIds = new Set(updatedDoc.unlockedBadges.map((b) => b.id));
      const newBadges: UnlockedBadge[] = [];
      for (const lvl of LOVE_METER_LEVELS) {
        if (lvl.level <= progress.currentLevel && !existingBadgeIds.has(lvl.badgeId)) {
          newBadges.push({
            id: lvl.badgeId,
            title: lvl.title,
            description: lvl.badgeDescription,
            unlockedAt: new Date(nowMs),
          });
        }
      }
      await CoupleLoveMeter.updateOne(
        { coupleId: input.coupleId },
        {
          $set: { currentLevel: progress.currentLevel },
          ...(newBadges.length ? { $push: { unlockedBadges: { $each: newBadges } } } : {}),
        }
      );

      const reachedDef = LOVE_METER_LEVELS.find((l) => l.level === progress.currentLevel);
      if (reachedDef) {
        milestoneUnlocked = {
          level: reachedDef.level,
          title: reachedDef.title,
          message: reachedDef.celebrationMessage,
        };
      }
    }
  }

  const meter = await getLoveMeterSummary(input.coupleId);

  if (input.roomCode) {
    getIO()
      ?.to(`room:${input.roomCode.toUpperCase()}`)
      .emit("love-meter:updated", {
        meter,
        awardedEvent: {
          eventType: input.eventType,
          sourceActivity: input.sourceActivity,
          label: input.label,
          pointsAwarded: points,
        },
        milestoneUnlocked,
      });
  }

  return {
    awarded: true,
    pointsAwarded: points,
    milestoneUnlocked,
    meter,
  };
}

/**
 * Processes verified active shared heartbeat time & daily return bonus.
 * Only counts time when BOTH partners are connected and active (not offline/idle).
 */
export async function processSharedPlayHeartbeat(
  room: RoomRecord,
  actorMemberId: string,
  nowMs = Date.now()
): Promise<AwardLoveMeterResult | null> {
  if (room.ended || room.members.length < 2) return null;

  const bothOnline = room.members.every(
    (m) => !m.explicitOffline && nowMs - m.lastSeenAt <= ONLINE_RECENCY_MS
  );
  if (!bothOnline) return null;

  const coupleId = resolveCoupleIdForRoom(room);
  const meterDoc = await CoupleLoveMeter.findOneAndUpdate(
    { coupleId },
    {
      $setOnInsert: {
        coupleId,
        totalPoints: 0,
        currentLevel: 1,
        unlockedBadges: [
          {
            id: LOVE_METER_LEVELS[0].badgeId,
            title: LOVE_METER_LEVELS[0].title,
            description: LOVE_METER_LEVELS[0].badgeDescription,
            unlockedAt: new Date(nowMs),
          },
        ],
        activePlaySecondsAccumulated: 0,
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  let latestResult: AwardLoveMeterResult | null = null;

  // 1. Return-together bonus on a different UTC day than room creation
  const createdDay = getUtcDayKey(room.createdAt);
  const todayKey = getUtcDayKey(nowMs);
  if (todayKey > createdDay && meterDoc.lastReturnBonusDay !== todayKey) {
    const res = await awardLoveMeterEvent({
      coupleId,
      roomCode: room.code,
      actorMemberId,
      eventType: "return_together_daily",
      sourceActivity: "daily-return",
      label: "Returned together on a new day",
      idempotencyKey: `${coupleId}:return:${todayKey}`,
      nowMs,
    });
    await CoupleLoveMeter.updateOne(
      { coupleId },
      { $set: { lastReturnBonusDay: todayKey } }
    );
    if (res.awarded) latestResult = res;
  }

  // 2. Active shared play time (10 minutes = 10 pts, max 3/day)
  const prevAt = meterDoc.lastActivePlayAt ? meterDoc.lastActivePlayAt.getTime() : nowMs;
  const rawElapsedSec = Math.max(0, Math.floor((nowMs - prevAt) / 1000));
  const clampedStepSec = Math.min(MAX_HEARTBEAT_STEP_SECONDS, rawElapsedSec);

  const nextAccumulated = (meterDoc.activePlaySecondsAccumulated || 0) + clampedStepSec;
  if (nextAccumulated >= ACTIVE_PLAY_INTERVAL_SECONDS) {
    const remaining = nextAccumulated % ACTIVE_PLAY_INTERVAL_SECONDS;
    await CoupleLoveMeter.updateOne(
      { coupleId },
      {
        $set: {
          activePlaySecondsAccumulated: remaining,
          lastActivePlayAt: new Date(nowMs),
        },
      }
    );
    const bucketIndex = Math.floor(nowMs / (ACTIVE_PLAY_INTERVAL_SECONDS * 1000));
    const timeRes = await awardLoveMeterEvent({
      coupleId,
      roomCode: room.code,
      actorMemberId,
      eventType: "active_shared_play_10m",
      sourceActivity: "shared-play-time",
      label: "10 minutes of active shared play",
      idempotencyKey: `${coupleId}:time:${todayKey}:${bucketIndex}`,
      nowMs,
    });
    if (timeRes.awarded) latestResult = timeRes;
  } else {
    await CoupleLoveMeter.updateOne(
      { coupleId },
      {
        $set: {
          activePlaySecondsAccumulated: nextAccumulated,
          lastActivePlayAt: new Date(nowMs),
        },
      }
    );
  }

  return latestResult;
}
