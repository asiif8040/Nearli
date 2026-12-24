import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import { startIsolatedTestServer, type TestServerContext } from "../helpers/testServer.js";

const ORIGIN = "http://localhost:3001";

describe("Mailjet Email Service, Partner Invites & Auth Emails", () => {
  let ctx: TestServerContext;
  const originalFetch = globalThis.fetch;

  beforeAll(async () => {
    ctx = await startIsolatedTestServer();
  });

  beforeEach(async () => {
    await ctx.clearDatabase();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  afterAll(async () => {
    await ctx.teardown();
  });

  it("sends Mailjet v3.1 SandboxMode=true payload and marks delivered=false, sandboxed=true", async () => {
    const { env } = await import("../../src/config/env.js");
    env.EMAIL_PROVIDER = "mailjet";
    env.MJ_APIKEY_PUBLIC = "mj-pub-test";
    env.MJ_APIKEY_PRIVATE = "mj-priv-test";
    env.EMAIL_FROM = "sender@example.com";
    env.EMAIL_FROM_NAME = "NEARLI";
    env.MAILJET_SANDBOX_MODE = true;

    let capturedBody: Record<string, unknown> | null = null;
    let capturedAuth = "";

    globalThis.fetch = vi.fn(async (_url, init) => {
      capturedAuth = (init?.headers as Record<string, string>)?.Authorization || "";
      capturedBody = JSON.parse(String(init?.body || "{}"));
      return new Response(
        JSON.stringify({ Messages: [{ Status: "success", To: [{ MessageUUID: "uuid-1" }] }] }),
        { status: 200 }
      );
    }) as typeof fetch;

    const res = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({
        mode: "couple",
        displayName: "Aarav",
        partnerEmail: "maya@example.com",
      });

    expect(res.status).toBe(201);
    expect(res.body.emailInvite).toEqual({
      attempted: true,
      delivered: false,
      sandboxed: true,
      recipient: "maya@example.com",
    });

    expect(capturedAuth).toMatch(/^Basic /);
    expect(capturedBody?.SandboxMode).toBe(true);
    const msg = (capturedBody?.Messages as Array<Record<string, unknown>>)?.[0];
    expect(msg?.Subject).toBe("You've been invited to connect on NEARLI");
    expect((msg?.From as { Email: string; Name: string }).Email).toBe("sender@example.com");
    expect((msg?.To as Array<{ Email: string }>)[0].Email).toBe("maya@example.com");
    expect(String(msg?.HTMLPart)).toContain("#C91670");
    expect(String(msg?.HTMLPart)).toContain("Join Your Private Room");
    expect(String(msg?.HTMLPart)).toContain(`/room/${res.body.room.code}?token=`);
    expect(String(msg?.TextPart)).toContain(`/room/${res.body.room.code}?token=`);
  });

  it("sends live email when MAILJET_SANDBOX_MODE=false and rejects invalid emails", async () => {
    const { env } = await import("../../src/config/env.js");
    env.EMAIL_PROVIDER = "mailjet";
    env.MJ_APIKEY_PUBLIC = "mj-pub-test";
    env.MJ_APIKEY_PRIVATE = "mj-priv-test";
    env.EMAIL_FROM = "sender@example.com";
    env.MAILJET_SANDBOX_MODE = false;

    const badEmail = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Aarav", partnerEmail: "not-an-email" });
    expect(badEmail.status).toBe(400);

    globalThis.fetch = vi.fn(async () => {
      return new Response(
        JSON.stringify({ Messages: [{ Status: "success", To: [{ MessageUUID: "uuid-live" }] }] }),
        { status: 200 }
      );
    }) as typeof fetch;

    const okRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "friends", displayName: "Sam", partnerEmail: "alex@example.com" });
    expect(okRes.status).toBe(201);
    expect(okRes.body.emailInvite).toEqual({
      attempted: true,
      delivered: true,
      sandboxed: false,
      recipient: "alex@example.com",
    });
  });

  it("keeps room created, invitation URL active, and 2-person cap intact when Mailjet fails", async () => {
    const { env } = await import("../../src/config/env.js");
    env.EMAIL_PROVIDER = "mailjet";
    env.MJ_APIKEY_PUBLIC = "mj-pub-test";
    env.MJ_APIKEY_PRIVATE = "mj-priv-test";
    env.EMAIL_FROM = "sender@example.com";
    env.MAILJET_SANDBOX_MODE = false;

    globalThis.fetch = vi.fn(async () => {
      return new Response(JSON.stringify({ ErrorMessage: "Mailjet outage" }), { status: 500 });
    }) as typeof fetch;

    const createRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Aarav", partnerEmail: "maya@example.com" });

    expect(createRes.status).toBe(201);
    expect(createRes.body.emailInvite.attempted).toBe(true);
    expect(createRes.body.emailInvite.delivered).toBe(false);
    expect(createRes.body.emailInvite.error).toMatch(/could not be delivered/i);

    const { room, inviteToken, memberId: ownerId } = createRes.body;

    // Room and invite link still work and enforce 2-person cap
    const getRes = await request(ctx.app)
      .get(`/api/rooms/${room.code}?token=${encodeURIComponent(inviteToken)}&memberId=${encodeURIComponent(ownerId)}`)
      .set("Origin", ORIGIN);
    expect(getRes.status).toBe(200);

    const joinRes = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Maya" });
    expect(joinRes.status).toBe(200);

    const thirdJoin = await request(ctx.app)
      .post(`/api/rooms/${room.code}/join`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, displayName: "Intruder" });
    expect(thirdJoin.status).toBe(403);
  });

  it("supports signup verification and forgot-password via Mailjet and enforces invite-email auth & rate limit", async () => {
    const { env } = await import("../../src/config/env.js");
    env.EMAIL_PROVIDER = "mailjet";
    env.MJ_APIKEY_PUBLIC = "mj-pub-test";
    env.MJ_APIKEY_PRIVATE = "mj-priv-test";
    env.EMAIL_FROM = "sender@example.com";
    env.MAILJET_SANDBOX_MODE = true;

    const sentSubjects: string[] = [];
    globalThis.fetch = vi.fn(async (_url, init) => {
      const body = JSON.parse(String(init?.body || "{}"));
      sentSubjects.push(body.Messages?.[0]?.Subject);
      return new Response(
        JSON.stringify({ Messages: [{ Status: "success", To: [{ MessageUUID: "uuid-auth" }] }] }),
        { status: 200 }
      );
    }) as typeof fetch;

    const signup = await request(ctx.app)
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "verify@example.com", password: "Password123!", name: "VerifyUser" });
    expect(signup.status).toBe(201);

    const forgot = await request(ctx.app)
      .post("/api/auth/forgot-password")
      .set("Origin", ORIGIN)
      .send({ email: "verify@example.com" });
    expect(forgot.status).toBe(200);
    expect(sentSubjects).toContain("Verify your NEARLI email");
    expect(sentSubjects).toContain("Reset your NEARLI password");

    // Invite-email endpoint authorization & rate limiting
    const roomRes = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", ORIGIN)
      .send({ mode: "couple", displayName: "Owner" });
    const { room, inviteToken, memberId } = roomRes.body;

    const badMember = await request(ctx.app)
      .post(`/api/rooms/${room.code}/invite-email`)
      .set("Origin", ORIGIN)
      .send({ token: inviteToken, memberId: "wrong-member", recipientEmail: "p@example.com" });
    expect(badMember.status).toBe(403);

    let hit429 = false;
    for (let i = 0; i < 12; i++) {
      const r = await request(ctx.app)
        .post(`/api/rooms/${room.code}/invite-email`)
        .set("Origin", ORIGIN)
        .send({ token: inviteToken, memberId, recipientEmail: "p@example.com" });
      if (r.status === 429) {
        hit429 = true;
        break;
      }
    }
    expect(hit429).toBe(true);
  });
});
