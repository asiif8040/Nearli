import request from "supertest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { startIsolatedTestServer, type TestServerContext } from "../helpers/testServer.js";

const ORIGIN = "http://localhost:3001";

describe("Our Future Together API, Authorization & Privacy", () => {
  let ctx: TestServerContext;

  beforeAll(async () => {
    ctx = await startIsolatedTestServer();
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  beforeEach(async () => {
    await ctx.clearDatabase();
  });

  it("enforces authorized room membership, hides unrevealed answers, supports refresh, and protects memories", async () => {
    // Create room + join partner
    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ displayName: "Aarav", mode: "couple" });
    expect(createRes.status).toBe(201);
    const code = createRes.body.room.code as string;
    const token = createRes.body.inviteToken as string;
    const m1 = createRes.body.memberId as string;

    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${code}/join`)
      .set("Origin", ORIGIN)
      .send({ token, displayName: "Maya" });
    expect(joinRes.status).toBe(200);
    const m2 = joinRes.body.memberId as string;

    // Unauthorized caller / wrong memberId rejected
    const unauthGet = await request(ctx.app).get(
      `/api/rooms/${code}/our-future?token=${token}&memberId=intruder`
    );
    expect(unauthGet.status).toBe(403);

    // Start experience
    const startRes = await request(ctx.app)
      .post(`/api/rooms/${code}/our-future`)
      .set("Origin", ORIGIN)
      .send({ token, memberId: m1, action: "start" });
    expect(startRes.status).toBe(200);
    expect(startRes.body.ourFutureState.started).toBe(true);

    // Aarav submits Chapter 0
    const sub1 = await request(ctx.app)
      .post(`/api/rooms/${code}/our-future`)
      .set("Origin", ORIGIN)
      .send({
        token,
        memberId: m1,
        action: "submit_chapter",
        chapterIndex: 0,
        answers: { homeType: "Beach house", interior: "Minimal" },
      });
    expect(sub1.status).toBe(200);

    // Maya fetches state -> MUST NOT see Aarav's unrevealed answers
    const mayaGet = await request(ctx.app).get(
      `/api/rooms/${code}/our-future?token=${token}&memberId=${m2}`
    );
    expect(mayaGet.status).toBe(200);
    expect(mayaGet.body.ourFutureState.chapters[0].submittedBy).toEqual([true, false]);
    expect(mayaGet.body.ourFutureState.chapters[0].submissions[0]).toBeNull();

    // Aarav refreshes -> CAN see his own submitted answers
    const aaravRefresh = await request(ctx.app).get(
      `/api/rooms/${code}/our-future?token=${token}&memberId=${m1}`
    );
    expect(aaravRefresh.status).toBe(200);
    expect(aaravRefresh.body.ourFutureState.chapters[0].submissions[0].answers.homeType).toBe(
      "Beach house"
    );

    // Maya submits Chapter 0 -> reveals to both
    const sub2 = await request(ctx.app)
      .post(`/api/rooms/${code}/our-future`)
      .set("Origin", ORIGIN)
      .send({
        token,
        memberId: m2,
        action: "submit_chapter",
        chapterIndex: 0,
        answers: { homeType: "Beach house", interior: "Scandinavian" },
      });
    expect(sub2.status).toBe(200);
    expect(sub2.body.ourFutureState.chapters[0].revealed).toBe(true);
    expect(sub2.body.ourFutureState.chapters[0].submissions[0].answers.homeType).toBe("Beach house");

    // Unauthenticated Memories save is rejected with 401
    const unauthMem = await request(ctx.app)
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .send({ type: "scrapbook", title: "Our Future Together" });
    expect(unauthMem.status).toBe(401);

    // Authenticated user can save Vision Board to Memories
    const agent = request.agent(ctx.app);
    await agent.post("/api/auth/signup").set("Origin", ORIGIN).send({
      email: "couple@example.com",
      password: "StrongPassword123!",
      name: "Aarav",
    });

    const authMem = await agent
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .send({
        type: "scrapbook",
        title: "Our Future Together",
        tags: ["our-future-together", "vision-board"],
        meta: { experience: "our-future-together", roomCode: code },
      });
    expect(authMem.status).toBe(201);
  });
});
