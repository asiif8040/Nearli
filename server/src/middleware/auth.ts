import type { NextFunction, Request, Response } from "express";
import rateLimit from "express-rate-limit";
import { env, getAllowedOrigins } from "../config/env.js";
import { Session, User, type IUser } from "../models/auth.js";
import { hashToken } from "../utils/crypto.js";

export const SESSION_COOKIE_NAME = "nearli_session";

export interface AuthenticatedRequest extends Request {
  user?: IUser;
  sessionId?: string;
}

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Please try again shortly." },
});

export const inviteEmailRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many invitation emails sent. Please wait a few minutes and try again." },
});

export const apiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) =>
    req.path === "/health" ||
    req.path.startsWith("/api/webrtc") ||
    /^\/api\/rooms\/[^/]+\/(signal|heartbeat)$/.test(req.path),
  message: { error: "Rate limit exceeded. Please slow down." },
});

export const webrtcRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    const memberId =
      (typeof req.query?.memberId === "string" && req.query.memberId) ||
      (typeof req.body?.memberId === "string" && req.body.memberId) ||
      "";
    return memberId ? `member:${memberId}` : req.ip || "unknown";
  },
  validate: false,
  message: { error: "Too many call signaling requests. Please slow down." },
});

export function getCookieOptions() {
  const isProd = env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  };
}

export function getClearCookieOptions() {
  const isProd = env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: (isProd ? "none" : "lax") as "none" | "lax",
    path: "/",
  };
}

async function resolveSession(
  req: AuthenticatedRequest
): Promise<{ user: IUser; sessionId: string } | { error: string }> {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (!rawToken) {
    return { error: "Authentication required." };
  }

  const tokenHash = hashToken(rawToken);
  const now = new Date();
  const session = await Session.findOne({
    tokenHash,
    revokedAt: { $exists: false },
    expiresAt: { $gt: now },
  });

  if (!session) {
    return { error: "Session expired or invalid." };
  }

  const user = await User.findById(session.userId);
  if (!user) {
    return { error: "User account not found." };
  }

  return { user, sessionId: String(session._id) };
}

/**
 * Verifies HttpOnly session cookie against MongoDB Session + explicit expiration check.
 */
export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resolved = await resolveSession(req);
    if ("error" in resolved) {
      res.status(401).json({ error: resolved.error });
      return;
    }

    req.user = resolved.user;
    req.sessionId = resolved.sessionId;
    next();
  } catch {
    res.status(500).json({ error: "Authentication check failed." });
  }
}

/**
 * Attaches req.user when a valid session cookie is present without returning 401 for guests.
 */
export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const resolved = await resolveSession(req);
    if (!("error" in resolved)) {
      req.user = resolved.user;
      req.sessionId = resolved.sessionId;
    }
  } catch {
    // Treat lookup errors as unauthenticated for optional session checks
  }
  next();
}

/**
 * Lightweight Origin/Referer check for cookie-authenticated mutations (CSRF mitigation).
 */
export function requireTrustedOrigin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  if (req.method === "GET" || req.method === "HEAD" || req.method === "OPTIONS") {
    next();
    return;
  }
  const allowed = new Set(getAllowedOrigins());
  const origin = req.headers.origin;
  if (origin) {
    if (!allowed.has(origin.replace(/\/+$/, ""))) {
      res.status(403).json({ error: "Untrusted request origin." });
      return;
    }
    next();
    return;
  }

  const referer = req.headers.referer;
  if (referer) {
    try {
      const refOrigin = new URL(referer).origin;
      if (!allowed.has(refOrigin.replace(/\/+$/, ""))) {
        res.status(403).json({ error: "Untrusted request referer." });
        return;
      }
      next();
      return;
    } catch {
      res.status(403).json({ error: "Invalid request referer." });
      return;
    }
  }

  // Cookie-authenticated state changes must carry a trusted Origin or Referer
  if (req.cookies?.[SESSION_COOKIE_NAME]) {
    res.status(403).json({ error: "Origin or Referer required for authenticated mutations." });
    return;
  }
  next();
}
