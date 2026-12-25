import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { User, Session } from "../../src/models/auth.js";
import { Memory } from "../../src/models/memory.js";
import { startIsolatedTestServer, type TestServerContext } from "../helpers/testServer.js";

const ORIGIN = "http://localhost:3001";

describe("Authentication, Memories Ownership & Security Tests", () => {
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

  it("supports signup with Argon2id hashing, duplicate rejection, login, /me, and logout revocation", async () => {
    const agent = request.agent(ctx.app);

    const signupRes = await agent
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "maya@example.com", password: "StrongPassword123!", name: "Maya", city: "London" });
    expect(signupRes.status).toBe(201);
    expect(signupRes.body.user.email).toBe("maya@example.com");
    expect(signupRes.body.user.passwordHash).toBeUndefined();

    // Password is Argon2id hashed in DB
    const dbUser = await User.findOne({ email: "maya@example.com" });
    expect(dbUser).toBeTruthy();
    expect(dbUser!.passwordHash).toMatch(/^\$argon2id\$/);

    // Duplicate registration rejected
    const dupRes = await request(ctx.app)
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "maya@example.com", password: "AnotherPassword123!", name: "Maya2" });
    expect(dupRes.status).toBe(409);

    // /session returns 200 for guests without logging a 401 browser error
    const guestSessionRes = await request(ctx.app).get("/api/auth/session").set("Origin", ORIGIN);
    expect(guestSessionRes.status).toBe(200);
    expect(guestSessionRes.body).toEqual({ authenticated: false, user: null });

    // /me succeeds with session cookie
    const meRes = await agent.get("/api/auth/me").set("Origin", ORIGIN);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe("maya@example.com");

    const authSessionRes = await agent.get("/api/auth/session").set("Origin", ORIGIN);
    expect(authSessionRes.status).toBe(200);
    expect(authSessionRes.body.authenticated).toBe(true);
    expect(authSessionRes.body.user.email).toBe("maya@example.com");

    // Logout revokes session
    const logoutRes = await agent.post("/api/auth/logout").set("Origin", ORIGIN);
    expect(logoutRes.status).toBe(200);

    const meAfterLogout = await agent.get("/api/auth/me").set("Origin", ORIGIN);
    expect(meAfterLogout.status).toBe(401);

    const sessionAfterLogout = await agent.get("/api/auth/session").set("Origin", ORIGIN);
    expect(sessionAfterLogout.status).toBe(200);
    expect(sessionAfterLogout.body).toEqual({ authenticated: false, user: null });

    // Login with wrong password vs right password
    const badLogin = await agent
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ email: "maya@example.com", password: "WrongPassword!" });
    expect(badLogin.status).toBe(401);

    const goodLogin = await agent
      .post("/api/auth/login")
      .set("Origin", ORIGIN)
      .send({ email: "maya@example.com", password: "StrongPassword123!" });
    expect(goodLogin.status).toBe(200);

    // Expired session cannot access protected endpoints
    await Session.updateMany({ userId: dbUser!._id }, { $set: { expiresAt: new Date(Date.now() - 1000) } });
    const expiredCheck = await agent.get("/api/memories").set("Origin", ORIGIN);
    expect(expiredCheck.status).toBe(401);
  });

  it("rejects unauthenticated requests and forged X-Nearli-Client-Id headers", async () => {
    const unauth = await request(ctx.app).get("/api/memories").set("Origin", ORIGIN);
    expect(unauth.status).toBe(401);

    const forgedHeader = await request(ctx.app)
      .get("/api/memories")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", "forged-legacy-client-id-12345");
    expect(forgedHeader.status).toBe(401);

    const mediaSign = await request(ctx.app)
      .post("/api/media/sign")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", "forged-legacy-client-id-12345")
      .send({ folderKind: "memories", resourceType: "image" });
    expect(mediaSign.status).toBe(401);
  });

  it("enforces strict server-verified ownerId isolation across Memories, Scrapbook, Letters & Art Studio", async () => {
    const agentA = request.agent(ctx.app);
    const agentB = request.agent(ctx.app);

    const userA = await agentA
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "usera@example.com", password: "Password123!", name: "UserA" });
    const userB = await agentB
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "userb@example.com", password: "Password123!", name: "UserB" });

    const userAId = userA.body.user.id;
    const userBId = userB.body.user.id;

    // User A creates memory even if attempting to pass a forged ownerId in body -> server overrides with req.user._id
    const createdA = await agentA
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .send({
        ownerId: userBId,
        type: "artwork",
        title: "Sunset Sketch",
        note: "Drawn together",
      });
    expect(createdA.status).toBe(201);
    expect(createdA.body.memory.ownerId).toBe(userAId);
    const memId = createdA.body.memory._id;

    // User B cannot list, patch, or delete User A's memory
    const listB = await agentB.get("/api/memories").set("Origin", ORIGIN);
    expect(listB.status).toBe(200);
    expect(listB.body.memories).toHaveLength(0);

    const patchB = await agentB
      .patch(`/api/memories/${memId}`)
      .set("Origin", ORIGIN)
      .send({ title: "Hijacked" });
    expect(patchB.status).toBe(404);

    const delB = await agentB.delete(`/api/memories/${memId}`).set("Origin", ORIGIN);
    expect(delB.status).toBe(404);

    // User A can update and delete
    const patchA = await agentA
      .patch(`/api/memories/${memId}`)
      .set("Origin", ORIGIN)
      .send({ title: "Sunset Sketch v2" });
    expect(patchA.status).toBe(200);
    expect(patchA.body.memory.title).toBe("Sunset Sketch v2");

    const delA = await agentA.delete(`/api/memories/${memId}`).set("Origin", ORIGIN);
    expect(delA.status).toBe(200);

    // Legacy unclaimed records are never returned to authenticated users
    await Memory.create({
      clientId: "legacy-client-abc",
      legacyClientId: "legacy-client-abc",
      legacyOwnershipState: "unclaimed_legacy",
      type: "letter",
      title: "Legacy Letter",
    });
    const listA = await agentA.get("/api/memories").set("Origin", ORIGIN);
    expect(listA.body.memories).toHaveLength(0);
  });

  it("enforces ownership on Cloudinary media signing, registration, and deletion", async () => {
    const agentA = request.agent(ctx.app);
    const agentB = request.agent(ctx.app);

    await agentA
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "mediaa@example.com", password: "Password123!", name: "MediaA" });
    await agentB
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "mediab@example.com", password: "Password123!", name: "MediaB" });

    const signA = await agentA
      .post("/api/media/sign")
      .set("Origin", ORIGIN)
      .send({ folderKind: "memories", resourceType: "image", bytes: 102400 });
    expect(signA.status).toBe(200);
    expect(signA.body.signature).toBeTruthy();

    // User B cannot register a file in User A's folder namespace
    const hijackReg = await agentB
      .post("/api/media/files")
      .set("Origin", ORIGIN)
      .send({
        publicId: `${signA.body.folder}/hijacked-1`,
        secureUrl: "https://res.cloudinary.com/test-cloud/image/upload/v1/hijacked-1.png",
        resourceType: "image",
        format: "png",
        bytes: 1024,
        folder: signA.body.folder,
      });
    expect(hijackReg.status).toBe(403);

    // User A registers their own file
    const regA = await agentA
      .post("/api/media/files")
      .set("Origin", ORIGIN)
      .send({
        publicId: `${signA.body.folder}/art-1`,
        secureUrl: "https://res.cloudinary.com/test-cloud/image/upload/v1/art-1.png",
        resourceType: "image",
        format: "png",
        bytes: 1024,
        folder: signA.body.folder,
      });
    expect(regA.status).toBe(201);
    const fileId = regA.body.file._id;

    // User B cannot delete User A's media file
    const delB = await agentB.delete(`/api/media/files/${fileId}`).set("Origin", ORIGIN);
    expect(delB.status).toBe(404);
  });

  it("enforces CSRF origin/referer checks and does not fake email reset success when unconfigured", async () => {
    const blockedOrigin = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", "https://evil.example.com")
      .send({ mode: "couple", displayName: "Evil" });
    expect(blockedOrigin.status).toBe(403);

    const agent = request.agent(ctx.app);
    await agent
      .post("/api/auth/signup")
      .set("Origin", ORIGIN)
      .send({ email: "csrf@example.com", password: "Password123!", name: "CsrfUser" });

    // Cookie-authenticated mutation without Origin or Referer is rejected
    const missingOrigin = await agent
      .post("/api/memories")
      .send({ type: "letter", title: "CSRF Test" });
    expect(missingOrigin.status).toBe(403);

    // Forgot-password fails honestly when EMAIL_PROVIDER_API_KEY is not configured
    const forgot = await request(ctx.app)
      .post("/api/auth/forgot-password")
      .set("Origin", ORIGIN)
      .send({ email: "csrf@example.com" });
    expect(forgot.status).toBe(503);
  });
});
