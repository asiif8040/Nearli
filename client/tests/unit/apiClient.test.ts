import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  apiUrl,
  describeApiError,
  ensureBackendReady,
  parseApiJson,
} from "../../src/lib/apiClient";
import { buildInviteUrl, parseInviteInput } from "../../src/lib/inviteUrl";

describe("apiClient & inviteUrl", () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it("normalizes API paths via apiUrl", () => {
    expect(apiUrl("/health")).toMatch(/\/health$/);
    expect(apiUrl("api/rooms")).toMatch(/\/api\/rooms$/);
  });

  it("parses JSON safely even on empty or malformed responses", async () => {
    const emptyRes = new Response(null, { status: 204 });
    expect(await parseApiJson(emptyRes)).toEqual({ data: null, rawText: "" });

    const htmlRes = new Response("<html>502 Bad Gateway</html>", { status: 502 });
    expect(await parseApiJson(htmlRes)).toEqual({
      data: null,
      rawText: "<html>502 Bad Gateway</html>",
    });

    const jsonRes = new Response(JSON.stringify({ ok: true }), { status: 200 });
    expect(await parseApiJson(jsonRes)).toEqual({
      data: { ok: true },
      rawText: '{"ok":true}',
    });
  });

  it("maps HTTP status codes to safe user-facing error messages", () => {
    expect(describeApiError(429, undefined, "req-1")).toMatch(/Too many requests.*req-1/);
    expect(describeApiError(503, undefined, "req-2")).toMatch(/waking up.*req-2/);
    expect(describeApiError(403, "Blocked", "req-3")).toBe("Blocked");
  });

  it("retries /health during cold-start failures until backend is ready", async () => {
    let calls = 0;
    globalThis.fetch = vi.fn(async () => {
      calls += 1;
      if (calls === 1) {
        throw new TypeError("Failed to fetch");
      }
      return new Response(JSON.stringify({ ok: true, db: "mongodb" }), { status: 200 });
    }) as typeof fetch;

    const result = await ensureBackendReady({ maxWaitMs: 10000 });
    expect(result.ready).toBe(true);
    expect(result.db).toBe("mongodb");
    expect(calls).toBe(2);
  });

  it("builds and parses room invitation URLs safely without HTTPS: bug", () => {
    const url = buildInviteUrl("https://nearli-web.vercel.app", "AB12CD", "tok_xyz_999");
    expect(url).toBe("https://nearli-web.vercel.app/room/AB12CD?token=tok_xyz_999");

    const parsed = parseInviteInput(url, "");
    expect(parsed.code).toBe("AB12CD");
    expect(parsed.token).toBe("tok_xyz_999");
  });
});
