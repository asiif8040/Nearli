import crypto from "crypto";
import { describe, expect, it } from "vitest";
import { isInsecureSessionSecret, parseServerEnv } from "../../src/config/envSchema.js";

const BASE_PROD_ENV = {
  NODE_ENV: "production",
  MONGODB_URI: "mongodb://127.0.0.1:27017/nearli-test",
};

describe("SESSION_SECRET environment validation", () => {
  it("fails in production when SESSION_SECRET is missing, empty, or whitespace-only", () => {
    for (const badSecret of [undefined, "", "   ", "\t\n"]) {
      const res = parseServerEnv({
        ...BASE_PROD_ENV,
        SESSION_SECRET: badSecret,
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        expect(res.error.flatten().fieldErrors.SESSION_SECRET?.length).toBeGreaterThan(0);
      }
    }
  });

  it("fails in production for short or known insecure placeholder secrets without echoing the value", () => {
    const insecureInputs = [
      "too-short-secret",
      "nearli-dev-session-secret-change-in-prod",
      "nearli-e2e-test-session-secret-1234",
      "your-session-secret-replace-me-with-random-value",
      "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    ];

    for (const badSecret of insecureInputs) {
      const res = parseServerEnv({
        ...BASE_PROD_ENV,
        SESSION_SECRET: badSecret,
      });
      expect(res.success).toBe(false);
      if (!res.success) {
        const serialized = JSON.stringify(res.error.flatten().fieldErrors);
        expect(serialized).not.toContain(badSecret);
      }
    }

    expect(isInsecureSessionSecret("nearli-dev-session-secret-change-in-prod")).toBe(true);
  });

  it("accepts a crypto.randomBytes(32) secret in production", () => {
    const strongSecret = crypto.randomBytes(32).toString("hex");
    const res = parseServerEnv({
      ...BASE_PROD_ENV,
      SESSION_SECRET: strongSecret,
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.SESSION_SECRET).toBe(strongSecret);
    }
  });

  it("preserves explicit development fallback when SESSION_SECRET is omitted in development", () => {
    const res = parseServerEnv({
      NODE_ENV: "development",
      MONGODB_URI: "mongodb://127.0.0.1:27017/nearli-dev",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.SESSION_SECRET).toBe("nearli-dev-session-secret-change-in-prod");
    }
  });

  it("fails fast when MONGODB_URI is missing or empty", () => {
    const missing = parseServerEnv({
      NODE_ENV: "production",
      SESSION_SECRET: crypto.randomBytes(32).toString("hex"),
    });
    expect(missing.success).toBe(false);
    if (!missing.success) {
      expect(missing.error.flatten().fieldErrors.MONGODB_URI?.length).toBeGreaterThan(0);
    }
  });
});
