import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { io as ioClient, type Socket } from "socket.io-client";
import { startIsolatedTestServer, type TestServerContext } from "../helpers/testServer.js";

const ORIGIN = "http://localhost:3001";

function connectSocket(baseUrl: string, auth: Record<string, string>): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const s = ioClient(baseUrl, {
      auth,
      transports: ["websocket"],
      extraHeaders: { Origin: ORIGIN },
      reconnection: false,
    });
    const t = setTimeout(() => {
      s.disconnect();
      reject(new Error("Socket connect timeout"));
    }, 5000);
    s.on("connect", () => {
      clearTimeout(t);
      resolve(s);
    });
    s.on("connect_error", (err) => {
      clearTimeout(t);
      reject(err);
    });
  });
}

describe("Socket.IO Realtime & Auth Tests", () => {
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

  it("rejects unauthorized Socket.IO connections with invalid token or missing credentials", async () => {
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Aarav" });
    const { room, memberId } = createRes.body;

    await expect(
      connectSocket(ctx.baseUrl, { roomCode: room.code, token: "wrong", memberId })
    ).rejects.toThrow();

    await expect(connectSocket(ctx.baseUrl, {})).rejects.toThrow();
  });

  it("relays room:updated, webrtc:signal, and room:ended only to authorized room members", async () => {
    const r1 = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Aarav" });
    const j1 = await request(ctx.app)
      .post(`/api/rooms/${r1.body.room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: r1.body.inviteToken, displayName: "Maya" });

    // Separate second room to verify isolation
    const r2 = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "friends", displayName: "Other" });

    const s1 = await connectSocket(ctx.baseUrl, {
      roomCode: r1.body.room.code,
      token: r1.body.inviteToken,
      memberId: r1.body.memberId,
    });
    const s2 = await connectSocket(ctx.baseUrl, {
      roomCode: r1.body.room.code,
      token: r1.body.inviteToken,
      memberId: j1.body.memberId,
    });
    const sOther = await connectSocket(ctx.baseUrl, {
      roomCode: r2.body.room.code,
      token: r2.body.inviteToken,
      memberId: r2.body.memberId,
    });

    const p2Signals: unknown[] = [];
    const otherSignals: unknown[] = [];
    const p2Updates: unknown[] = [];
    const p2Ended: unknown[] = [];

    s2.on("webrtc:signal", (d) => p2Signals.push(d));
    sOther.on("webrtc:signal", (d) => otherSignals.push(d));
    s2.on("room:updated", (d) => p2Updates.push(d));
    s2.on("room:ended", (d) => p2Ended.push(d));

    // WebRTC signal relay
    s1.emit("webrtc:signal", { kind: "offer", payload: { type: "offer", sdp: "test-sdp" } });
    await new Promise((r) => setTimeout(r, 150));
    expect(p2Signals).toHaveLength(1);
    expect(otherSignals).toHaveLength(0); // cross-room isolation

    // Activity switch broadcasts room:updated
    await request(ctx.app)
      .post(`/api/rooms/${r1.body.room.code}/state`)
      .set("Origin", ORIGIN)
      .send({
        token: r1.body.inviteToken,
        memberId: r1.body.memberId,
        activeActivity: "two-castles",
      });
    await new Promise((r) => setTimeout(r, 150));
    expect(p2Updates.length).toBeGreaterThanOrEqual(1);

    // Owner ends room -> room:ended emitted
    await request(ctx.app)
      .post(`/api/rooms/${r1.body.room.code}/end`)
      .set("Origin", ORIGIN)
      .send({ token: r1.body.inviteToken, memberId: r1.body.memberId });
    await new Promise((r) => setTimeout(r, 150));
    expect(p2Ended).toHaveLength(1);

    s1.disconnect();
    s2.disconnect();
    sOther.disconnect();
  });
});
