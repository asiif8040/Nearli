import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { startIsolatedTestServer, type TestServerContext } from "../helpers/testServer.js";

const ORIGIN = "http://localhost:3001";
const OWNER_A = "owner-alpha-client-1234";
const OWNER_B = "owner-bravo-client-5678";

describe("Memories, Media/Art Studio & Security API Tests", () => {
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

  it("enforces authentication and ownership isolation on Memories CRUD", async () => {
    const unauth = await request(ctx.app).get("/api/memories").set("Origin", ORIGIN);
    expect(unauth.status).toBe(401);

    // Create memory as Owner A
    const created = await request(ctx.app)
      .post("/api/memories")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_A)
      .send({ type: "artwork", title: "Sunset Sketch", note: "Drawn together" });
    expect(created.status).toBe(201);
    const memId = created.body.memory._id;

    // Owner B cannot see Owner A's memories
    const listB = await request(ctx.app)
      .get("/api/memories")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_B);
    expect(listB.status).toBe(200);
    expect(listB.body.memories).toHaveLength(0);

    // Owner B cannot update or delete Owner A's memory
    const patchB = await request(ctx.app)
      .patch(`/api/memories/${memId}`)
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_B)
      .send({ title: "Hijacked" });
    expect(patchB.status).toBe(403);

    const delB = await request(ctx.app)
      .delete(`/api/memories/${memId}`)
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_B);
    expect(delB.status).toBe(403);

    // Owner A can update and delete
    const patchA = await request(ctx.app)
      .patch(`/api/memories/${memId}`)
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_A)
      .send({ title: "Sunset Sketch v2" });
    expect(patchA.status).toBe(200);
    expect(patchA.body.memory.title).toBe("Sunset Sketch v2");

    const delA = await request(ctx.app)
      .delete(`/api/memories/${memId}`)
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_A);
    expect(delA.status).toBe(200);
  });

  it("signs Art Studio / Media uploads and rejects oversized (>20MB) or invalid payloads", async () => {
    const signOk = await request(ctx.app)
      .post("/api/media/sign")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_A)
      .send({ folderKind: "memories", resourceType: "image", bytes: 102400 });
    expect(signOk.status).toBe(200);
    expect(signOk.body.signature).toBeTruthy();
    expect(signOk.body.cloudName).toBe("test-cloud");

    // Reject file > 20MB
    const tooLarge = await request(ctx.app)
      .post("/api/media/sign")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_A)
      .send({ folderKind: "memories", resourceType: "image", bytes: 25 * 1024 * 1024 });
    expect(tooLarge.status).toBe(400);

    // Reject invalid resourceType
    const badType = await request(ctx.app)
      .post("/api/media/sign")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_A)
      .send({ folderKind: "memories", resourceType: "exe" });
    expect(badType.status).toBe(400);

    // Register uploaded file metadata and attach to memory
    const reg = await request(ctx.app)
      .post("/api/media/files")
      .set("Origin", ORIGIN)
      .set("X-Nearli-Client-Id", OWNER_A)
      .send({
        publicId: "nearli/memories/test-art-1",
        secureUrl: "https://res.cloudinary.com/test-cloud/image/upload/v1/test-art-1.png",
        resourceType: "image",
        format: "png",
        bytes: 1024,
        folder: signOk.body.folder,
      });
    expect(reg.status).toBe(201);
    expect(reg.body.file._id).toBeTruthy();
  });

  it("blocks untrusted origins via CORS/CSRF origin middleware", async () => {
    const blocked = await request(ctx.app)
      .post("/api/rooms")
      .set("Origin", "https://evil.example.com")
      .send({ mode: "couple", displayName: "Evil" });
    expect(blocked.status).toBe(403);
  });
});
