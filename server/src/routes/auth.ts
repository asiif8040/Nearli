import { Router, type Response } from "express";
import { z } from "zod";
import {
  EmailVerification,
  PasswordReset,
  Session,
  User,
} from "../models/auth.js";
import { env } from "../config/env.js";
import {
  authRateLimiter,
  getClearCookieOptions,
  getCookieOptions,
  optionalAuth,
  requireAuth,
  SESSION_COOKIE_NAME,
  type AuthenticatedRequest,
} from "../middleware/auth.js";
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from "../utils/crypto.js";
import {
  isEmailConfigured,
  sendPasswordChangedEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
  sendWelcomeEmail,
} from "../services/email.js";

const router = Router();

const signupSchema = z.object({
  email: z.string().email().max(120),
  password: z.string().min(8).max(128),
  name: z.string().min(1).max(40),
  city: z.string().max(40).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

async function createUserSession(
  userId: string,
  req: AuthenticatedRequest,
  res: Response
) {
  const rawToken = generateOpaqueToken(32);
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  await Session.create({
    userId,
    tokenHash,
    userAgent: req.headers["user-agent"]?.slice(0, 200),
    ip: req.ip,
    expiresAt,
  });

  res.cookie(SESSION_COOKIE_NAME, rawToken, getCookieOptions());
}

router.post("/signup", authRateLimiter, async (req: AuthenticatedRequest, res) => {
  const parsed = signupSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid signup details.", issues: parsed.error.flatten().fieldErrors });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const existing = await User.findOne({ email });
  if (existing) {
    res.status(409).json({ error: "An account with this email already exists." });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await User.create({
    email,
    passwordHash,
    name: parsed.data.name.trim(),
    city: parsed.data.city?.trim() || undefined,
    emailVerified: false,
  });

  const rawVerify = generateOpaqueToken(32);
  await EmailVerification.create({
    userId: user._id,
    tokenHash: hashToken(rawVerify),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  });

  await createUserSession(String(user._id), req, res);
  void sendVerificationEmail(user.email, user.name, rawVerify).catch(() => {});
  void sendWelcomeEmail(user.email, user.name).catch(() => {});

  res.status(201).json({
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      city: user.city,
      emailVerified: user.emailVerified,
    },
  });
});

router.post("/login", authRateLimiter, async (req: AuthenticatedRequest, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Valid email and password are required." });
    return;
  }

  const email = parsed.data.email.toLowerCase().trim();
  const user = await User.findOne({ email });
  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.password))) {
    res.status(401).json({ error: "Invalid email or password." });
    return;
  }

  await createUserSession(String(user._id), req, res);
  res.json({
    user: {
      id: user._id,
      email: user.email,
      name: user.name,
      city: user.city,
      emailVerified: user.emailVerified,
    },
  });
});

router.post("/logout", requireAuth, async (req: AuthenticatedRequest, res) => {
  if (req.sessionId) {
    await Session.updateOne({ _id: req.sessionId }, { $set: { revokedAt: new Date() } });
  }
  res.clearCookie(SESSION_COOKIE_NAME, getClearCookieOptions());
  res.json({ ok: true });
});

function formatAuthUser(u: NonNullable<AuthenticatedRequest["user"]>) {
  return {
    id: u._id,
    email: u.email,
    name: u.name,
    city: u.city,
    avatarUrl: u.avatarUrl,
    emailVerified: u.emailVerified,
  };
}

router.get("/session", optionalAuth, (req: AuthenticatedRequest, res) => {
  if (!req.user) {
    res.json({ authenticated: false, user: null });
    return;
  }
  res.json({ authenticated: true, user: formatAuthUser(req.user) });
});

router.get("/me", requireAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: formatAuthUser(req.user!) });
});

router.post("/verify-email", authRateLimiter, async (req, res) => {
  const token = typeof req.body?.token === "string" ? req.body.token : "";
  if (!token) {
    res.status(400).json({ error: "Verification token is required." });
    return;
  }

  const now = new Date();
  const record = await EmailVerification.findOneAndUpdate(
    {
      tokenHash: hashToken(token),
      usedAt: { $exists: false },
      expiresAt: { $gt: now },
    },
    { $set: { usedAt: now } },
    { new: true }
  );

  if (!record) {
    res.status(400).json({ error: "Verification link is invalid or expired." });
    return;
  }

  await User.updateOne(
    { _id: record.userId },
    { $set: { emailVerified: true, emailVerifiedAt: now } }
  );
  res.json({ verified: true });
});

router.post("/resend-verification", authRateLimiter, requireAuth, async (req: AuthenticatedRequest, res) => {
  if (!isEmailConfigured()) {
    res.status(503).json({ error: "Email delivery is not configured on this server." });
    return;
  }
  const u = req.user!;
  if (!u.emailVerified) {
    const raw = generateOpaqueToken(32);
    await EmailVerification.create({
      userId: u._id,
      tokenHash: hashToken(raw),
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    });
    void sendVerificationEmail(u.email, u.name, raw).catch(() => {});
  }
  res.json({ ok: true, message: "If your email is unverified, a new link has been sent." });
});

router.post("/forgot-password", authRateLimiter, async (req, res) => {
  if (!isEmailConfigured()) {
    res.status(503).json({ error: "Password reset email delivery is not configured on this server." });
    return;
  }
  const email = typeof req.body?.email === "string" ? req.body.email.toLowerCase().trim() : "";
  if (email) {
    const user = await User.findOne({ email });
    if (user) {
      const raw = generateOpaqueToken(32);
      await PasswordReset.create({
        userId: user._id,
        tokenHash: hashToken(raw),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      });
      void sendPasswordResetEmail(user.email, user.name, raw).catch(() => {});
    }
  }
  // Always identical response to prevent email enumeration
  res.json({ ok: true, message: "If an account exists for that email, a reset link has been sent." });
});

router.post("/reset-password", authRateLimiter, async (req, res) => {
  const schema = z.object({ token: z.string().min(10), password: z.string().min(8).max(128) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Valid token and password (min 8 chars) required." });
    return;
  }

  const now = new Date();
  const record = await PasswordReset.findOneAndUpdate(
    {
      tokenHash: hashToken(parsed.data.token),
      usedAt: { $exists: false },
      expiresAt: { $gt: now },
    },
    { $set: { usedAt: now } },
    { new: true }
  );

  if (!record) {
    res.status(400).json({ error: "Reset token is invalid or expired." });
    return;
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const user = await User.findByIdAndUpdate(record.userId, { $set: { passwordHash } }, { new: true });
  await Session.updateMany({ userId: record.userId }, { $set: { revokedAt: now } });

  if (user) void sendPasswordChangedEmail(user.email, user.name).catch(() => {});
  res.json({ ok: true });
});

router.post("/change-password", requireAuth, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    currentPassword: z.string().min(1),
    newPassword: z.string().min(8).max(128),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Valid current and new password required." });
    return;
  }

  const user = req.user!;
  if (!(await verifyPassword(user.passwordHash, parsed.data.currentPassword))) {
    res.status(401).json({ error: "Current password is incorrect." });
    return;
  }

  user.passwordHash = await hashPassword(parsed.data.newPassword);
  await user.save();
  await Session.updateMany(
    { userId: user._id, _id: { $ne: req.sessionId } },
    { $set: { revokedAt: new Date() } }
  );
  void sendPasswordChangedEmail(user.email, user.name).catch(() => {});
  res.json({ ok: true });
});

router.get("/sessions", requireAuth, async (req: AuthenticatedRequest, res) => {
  const list = await Session.find({
    userId: req.user!._id,
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  })
    .select("userAgent ip createdAt expiresAt")
    .sort({ createdAt: -1 });
  res.json({ sessions: list, currentSessionId: req.sessionId });
});

router.delete("/sessions/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  await Session.updateOne(
    { _id: req.params.id, userId: req.user!._id },
    { $set: { revokedAt: new Date() } }
  );
  res.json({ ok: true });
});

export default router;
