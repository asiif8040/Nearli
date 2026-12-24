import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { startIsolatedTestServer, type TestServerContext } from "../helpers/testServer.js";

const ORIGIN = "http://localhost:3001";

describe("Room Lifecycle API (isolated MongoDB)", () => {
  let ctx: TestServerContext;

  beforeAll(async () => {
    ctx = await startIsolatedTestServer();
  });

  beforeEach(async () => {
    await ctx.clearDatabase();
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it("reports healthy status when MongoDB is connected", async () => {
    const res = await request(ctx.app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, service: "nearli-server", db: "mongodb" });
  });

  it("creates a room, joins a partner, blocks a 3rd participant, and preserves room across activities", async () => {
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Aarav", city: "Mumbai" });

    expect(createRes.status).toBe(201);
    expect(createRes.body.room.code).toMatch(/^[A-Z0-9]{6}$/);
    expect(createRes.body.inviteToken).toBeTruthy();
    expect(createRes.body.memberId).toBeTruthy();

    const { room, inviteToken, memberId: ownerId } = createRes.body;

    // Invalid token rejected
    const badJoin = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: "wrong-token", displayName: "Maya" });
    expect(badJoin.status).toBe(403);

    // Valid partner join
    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Maya", city: "London" });
    expect(joinRes.status).toBe(200);
    expect(joinRes.body.room.members).toHaveLength(2);
    const partnerId = joinRes.body.memberId;

    // Duplicate rejoin by existing memberId succeeds without adding 3rd slot
    const rejoinRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Maya", memberId: partnerId });
    expect(rejoinRes.status).toBe(200);
    expect(rejoinRes.body.room.members).toHaveLength(2);

    // 3rd participant strictly rejected
    const thirdJoin = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Intruder" });
    expect(thirdJoin.status).toBe(403);
    expect(thirdJoin.body.error).toMatch(/limited to two/i);

    // Switch activity & post note -> room code stays identical
    const stateRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/state`)
      .set("Origin", ORIGIN)
      .send({
        token: inviteToken,
        memberId: ownerId,
        activeActivity: "ludo",
        message: "Ready to play!",
      });
    expect(stateRes.status).toBe(200);
    expect(stateRes.body.room.code).toBe(room.code);
    expect(stateRes.body.room.activeActivity).toBe("ludo");
    expect(stateRes.body.room.messages.some((m: { text: string }) => m.text === "Ready to play!")).toBe(true);

    // Unauthorized state update rejected
    const badState = await request(ctx.app)
      .post(`/api/rooms/${room.code}/state`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, memberId: "fake-member", activeActivity: "dots" });
    expect(badState.status).toBe(403);
  });

  it("handles Leave Room (offline heartbeat) without ending the room", async () => {
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "friends", displayName: "Sam" });
    const { room, inviteToken, memberId: ownerId } = createRes.body;

    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Alex" });
    const partnerId = joinRes.body.memberId;

    const leaveRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/heartbeat`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, memberId: partnerId, offline: true });
    expect(leaveRes.status).toBe(200);
    expect(leaveRes.body.room.ended).toBe(false);

    const checkRes = await request(ctx.app)
      .get(`/api/rooms/${room.code}?token=${encodeURIComponent(inviteToken)}&memberId=${encodeURIComponent(ownerId)}`)
      .set("Origin", ORIGIN);
    expect(checkRes.status).toBe(200);
    expect(checkRes.body.room.ended).toBe(false);
  });

  it("prevents non-owner from ending room, allows owner end (410), and preserves saved memories", async () => {
    const authAgent = request.agent(ctx.app);
    const signupRes = await authAgent
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "owner-room@example.com", password: "Password123!", name: "OwnerUser" });
    expect(signupRes.status).toBe(201);

    const memRes = await authAgent
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .send({ type: "letter", title: "Keepsake", note: "Stay safe" });
    expect(memRes.status).toBe(201);

    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Owner" });
    const { room, inviteToken, memberId: ownerId } = createRes.body;

    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Partner" });
    const partnerId = joinRes.body.memberId;

    // Non-owner cannot end room
    const partnerEnd = await request(ctx.app)
      .post(`/api/rooms/${room.code}/end`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, memberId: partnerId });
    expect(partnerEnd.status).toBe(403);

    // Owner ends room
    const ownerEnd = await request(ctx.app)
      .post(`/api/rooms/${room.code}/end`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, memberId: ownerId });
    expect(ownerEnd.status).toBe(200);

    // Ended room returns 410 and cannot be updated
    const getAfter = await request(ctx.app)
      .get(`/api/rooms/${room.code}?token=${encodeURIComponent(inviteToken)}`)
      .set("Origin", ORIGIN);
    expect(getAfter.status).toBe(410);

    // Saved memories remain untouched
    const memCheck = await authAgent
      .get("/api/memories")
      .set("Origin", ORIGIN);
    expect(memCheck.status).toBe(200);
    expect(memCheck.body.memories).toHaveLength(1);
  });

  it("returns 404 for unknown/expired rooms and rejects expired room joins", async () => {
    const missing = await request(ctx.app)
      .get("/api/rooms/NOPE99?token=abc")
      .set("Origin", ORIGIN);
    expect(missing.status).toBe(404);

    // Insert an expired room directly into MongoDB
    await mongoose.connection.db!.collection("rooms").insertOne({
      code: "EXP123",
      inviteToken: "expired-token",
      mode: "couple",
      createdAt: Date.now() - 100000,
      expiresAt: Date.now() - 1000,
      members: [],
      messages: [],
      signals: [],
      activeActivity: "lobby",
    });

    const joinExpired = await request(ctx.app)
      .post("/api/rooms/EXP123/join")
      .set("Origin", ORIGIN)
      .send({ token: "expired-token", displayName: "Late" });
    expect(joinExpired.status).toBe(404);
  });

  it("enforces atomic 2-person cap under simultaneous join requests", async () => {
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Host" });
    const { room, inviteToken } = createRes.body;

    const [j1, j2] = await Promise.all([
      request(ctx.app)
        .post(`/api/rooms/${room.code}/join`)
        .set("Origin", ORIGIN)
        .send({ token: inviteToken, displayName: "PartnerA" }),
      request(ctx.app)
        .post(`/api/rooms/${room.code}/join`)
        .set("Origin", ORIGIN)
        .send({ token: inviteToken, displayName: "PartnerB" }),
    ]);

    const statuses = [j1.status, j2.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 403]);

    const dbRoom = await mongoose.connection.db!.collection("rooms").findOne({ code: room.code });
    expect(dbRoom?.members).toHaveLength(2);
  });

  it("preserves both updates during concurrent game move and room note mutations", async () => {
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "P1" });
    const { room, inviteToken, memberId: p1 } = createRes.body;

    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "P2" });
    const p2 = joinRes.body.memberId;

    const [tttRes, noteRes] = await Promise.all([
      request(ctx.app)
        .post(`/api/rooms/${room.code}/tictactoe`)
        .set("Origin", ORIGIN)
        .send({ token: inviteToken, memberId: p1, action: "move", index: 4 }),
      request(ctx.app)
        .post(`/api/rooms/${room.code}/state`)
        .set("Origin", ORIGIN)
        .send({ token: inviteToken, memberId: p2, message: "Concurrent note" }),
    ]);

    expect(tttRes.status).toBe(200);
    expect(noteRes.status).toBe(200);

    const dbRoom = await mongoose.connection.db!.collection("rooms").findOne({ code: room.code });
    expect(dbRoom?.ticTacToeState?.board?.[4]).toBe(0);
    expect(
      (dbRoom?.messages as Array<{ text: string }>).some((m) => m.text === "Concurrent note")
    ).toBe(true);
    expect(dbRoom?.ttlExpireAt).toBeInstanceOf(Date);
  });

  it("keeps WebRTC HTTP fallback signals ephemeral and out of MongoDB", async () => {
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Caller1" });
    const { room, inviteToken, memberId: p1 } = createRes.body;

    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Caller2" });
    const p2 = joinRes.body.memberId;

    const pushRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/signal`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, senderId: p1, kind: "offer", payload: { sdp: "v=0" } });
    expect(pushRes.status).toBe(200);

    const dbRoom = await mongoose.connection.db!.collection("rooms").findOne({ code: room.code });
    expect((dbRoom as Record<string, unknown>)?.signals).toBeUndefined();

    const pullRes = await request(ctx.app)
      .get(`/api/rooms/${room.code}/signal?token=${encodeURIComponent(inviteToken)}&memberId=${encodeURIComponent(p2)}`)
      .set("Origin", ORIGIN);
    expect(pullRes.status).toBe(200);
    expect(pullRes.body.signals).toHaveLength(1);
    expect(pullRes.body.signals[0].kind).toBe("offer");
  });
});
