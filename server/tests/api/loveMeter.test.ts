import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startIsolatedTestServer, type TestServerContext } from "../helpers/testServer.js";
import type {
  awardLoveMeterEvent as AwardLoveMeterEventFn,
  computeLevelProgress as ComputeLevelProgressFn,
  DAILY_TIME_REWARD_CAP as DailyTimeRewardCapType,
  getLoveMeterSummary as GetLoveMeterSummaryFn,
  processSharedPlayHeartbeat as ProcessSharedPlayHeartbeatFn,
} from "../../src/services/loveMeterService.js";
import type { hydrateRoomFromDb as HydrateRoomFromDbFn } from "../../src/services/roomRecordStore.js";

let awardLoveMeterEvent: typeof AwardLoveMeterEventFn;
let computeLevelProgress: typeof ComputeLevelProgressFn;
let DAILY_TIME_REWARD_CAP: typeof DailyTimeRewardCapType;
let getLoveMeterSummary: typeof GetLoveMeterSummaryFn;
let processSharedPlayHeartbeat: typeof ProcessSharedPlayHeartbeatFn;
let hydrateRoomFromDb: typeof HydrateRoomFromDbFn;

const ORIGIN = "http://localhost:3001";

describe("Love Meter Persistence, Scoring, Idempotency & Anti-Abuse", () => {
  let ctx: TestServerContext;

  beforeAll(async () => {
    ctx = await startIsolatedTestServer();
    const lm = await import("../../src/services/loveMeterService.js");
    const store = await import("../../src/services/roomRecordStore.js");
    awardLoveMeterEvent = lm.awardLoveMeterEvent;
    computeLevelProgress = lm.computeLevelProgress;
    DAILY_TIME_REWARD_CAP = lm.DAILY_TIME_REWARD_CAP;
    getLoveMeterSummary = lm.getLoveMeterSummary;
    processSharedPlayHeartbeat = lm.processSharedPlayHeartbeat;
    hydrateRoomFromDb = store.hydrateRoomFromDb;
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  beforeEach(async () => {
    await ctx.clearDatabase();
  });

  it("computes level thresholds (1-5) without resetting lifetime points", () => {
    expect(computeLevelProgress(0)).toMatchObject({ currentLevel: 1, levelTitle: "Sweethearts", levelPercentage: 0 });
    expect(computeLevelProgress(999)).toMatchObject({ currentLevel: 1, levelTitle: "Sweethearts", levelPercentage: 99, pointsToNextLevel: 1 });
    expect(computeLevelProgress(1000)).toMatchObject({ currentLevel: 2, levelTitle: "Lovebirds", levelPercentage: 0 });
    expect(computeLevelProgress(2500)).toMatchObject({ currentLevel: 3, levelTitle: "Inseparable", levelPercentage: 50 });
    expect(computeLevelProgress(3250)).toMatchObject({ currentLevel: 4, levelTitle: "Soulmates", levelPercentage: 25 });
    expect(computeLevelProgress(4350)).toMatchObject({
      currentLevel: 5,
      levelTitle: "Forever Together",
      levelPercentage: 100,
      isMaxLevel: true,
      lifetimeBonusPoints: 350,
    });
  });

  it("prevents duplicate rewards under concurrent identical submissions and enforces daily time caps", async () => {
    const coupleId = "room:CONC11";

    // Fire 5 concurrent identical completion events
    const results = await Promise.all(
      Array.from({ length: 5 }).map(() =>
        awardLoveMeterEvent({
          coupleId,
          eventType: "game_completed",
          sourceActivity: "ludo",
          label: "Completed Ludo match",
          idempotencyKey: `${coupleId}:ludo:match-1`,
        })
      )
    );

    const awardedCount = results.filter((r) => r.awarded).length;
    expect(awardedCount).toBe(1);

    const summary = await getLoveMeterSummary(coupleId);
    expect(summary.totalPoints).toBe(20);

    // Daily time-reward cap (max 3/day)
    const day = "2026-12-27";
    const nowMs = Date.parse(`${day}T12:00:00.000Z`);
    for (let i = 0; i < DAILY_TIME_REWARD_CAP + 2; i++) {
      await awardLoveMeterEvent({
        coupleId,
        eventType: "active_shared_play_10m",
        sourceActivity: "shared-play-time",
        label: "10 minutes of active shared play",
        idempotencyKey: `${coupleId}:time:${day}:${i}`,
        nowMs,
      });
    }

    const afterCap = await getLoveMeterSummary(coupleId);
    expect(afterCap.totalPoints).toBe(20 + DAILY_TIME_REWARD_CAP * 10);
  });

  it("enforces room authorization, awards points on real Tic-Tac-Toe win, and rejects idle single-user heartbeats", async () => {
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ displayName: "Aarav", mode: "couple" });
    const code = createRes.body.room.code as string;
    const token = createRes.body.inviteToken as string;
    const m1 = createRes.body.memberId as string;

    // Single-partner idle heartbeat must NOT award time points
    const singleRoom = await hydrateRoomFromDb(code);
    expect(singleRoom).toBeTruthy();
    const idleRes = await processSharedPlayHeartbeat(singleRoom!, m1, Date.now());
    expect(idleRes).toBeNull();

    // Partner joins
    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${code}/join`)
      .set("Origin", ORIGIN)
      .send({ token, displayName: "Maya" });
    const m2 = joinRes.body.memberId as string;

    // Unauthorized access rejected
    const unauth = await request(ctx.app).get(
      `/api/rooms/${code}/love-meter?token=${token}&memberId=intruder`
    );
    expect(unauth.status).toBe(403);

    // Play Tic-Tac-Toe to completion: X(0,1,2) vs O(3,4)
    const moves: Array<[string, number]> = [
      [m1, 0],
      [m2, 3],
      [m1, 1],
      [m2, 4],
      [m1, 2],
    ];
    for (const [mid, index] of moves) {
      const mv = await request(ctx.app)
        .post(`/api/rooms/${code}/tictactoe`)
        .set("Origin", ORIGIN)
        .send({ token, memberId: mid, action: "move", index });
      expect(mv.status).toBe(200);
    }

    // Both partners see 20 points on GET /love-meter
    const meterResA = await request(ctx.app).get(
      `/api/rooms/${code}/love-meter?token=${token}&memberId=${m1}`
    );
    const meterResB = await request(ctx.app).get(
      `/api/rooms/${code}/love-meter?token=${token}&memberId=${m2}`
    );
    expect(meterResA.status).toBe(200);
    expect(meterResA.body.meter.totalPoints).toBe(20);
    expect(meterResB.body.meter.totalPoints).toBe(20);
    expect(meterResA.body.meter.recentEvents[0].label).toContain("Tic-Tac-Toe");
  });

  it("awards +25 on authenticated POST /api/memories only with authorized room context", async () => {
    const agent = request.agent(ctx.app);
    await agent.post("/api/auth/signup").set("Origin", ORIGIN).send({
      email: "couple-mem@example.com",
      password: "StrongPassword123!",
      name: "Aarav",
    });

    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ displayName: "Aarav", mode: "couple" });
    const code = createRes.body.room.code as string;
    const token = createRes.body.inviteToken as string;
    const m1 = createRes.body.memberId as string;

    // 1. Personal memory without room context -> saved, loveMeter null
    const personalRes = await agent
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .send({ type: "scrapbook", title: "Personal note" });
    expect(personalRes.status).toBe(201);
    expect(personalRes.body.loveMeter).toBeNull();

    // 2. Forged memberId -> saved as personal memory, NO Love Meter reward
    const forgedRes = await agent
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .send({
        type: "scrapbook",
        title: "Forged room attempt",
        roomCode: code,
        token,
        memberId: "intruder-id",
      });
    expect(forgedRes.status).toBe(201);
    expect(forgedRes.body.loveMeter).toBeNull();

    // 3. Valid authorized room context -> awards +25
    const sharedRes = await agent
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .send({
        type: "scrapbook",
        title: "Our first memory",
        roomCode: code,
        token,
        memberId: m1,
      });
    expect(sharedRes.status).toBe(201);
    expect(sharedRes.body.loveMeter?.totalPoints).toBe(25);
  });
});
