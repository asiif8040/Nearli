import { Router } from "express";
import { z } from "zod";
import {
  GameState,
  Room,
  RoomEvent,
  RoomInvitation,
  RoomMember,
} from "../models/room.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { generateOpaqueToken, generateRoomCode, hashToken } from "../utils/crypto.js";
import { getIO } from "../realtime/socket.js";
import { env } from "../config/env.js";

const router = Router();

router.post("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    mode: z.enum(["couple", "friends"]).default("couple"),
    displayName: z.string().max(32).optional(),
    city: z.string().max(32).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid room configuration." });
    return;
  }

  let code = generateRoomCode(6);
  while (await Room.exists({ code })) {
    code = generateRoomCode(6);
  }

  const user = req.user!;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const room = await Room.create({
    code,
    mode: parsed.data.mode,
    status: "waiting",
    ownerId: user._id,
    memberCount: 1,
    maxMembers: 2,
    activeActivity: "lobby",
    expiresAt,
  });

  await RoomMember.create({
    roomId: room._id,
    userId: user._id,
    role: "owner",
    displayName: parsed.data.displayName?.trim() || user.name,
    city: parsed.data.city?.trim() || user.city,
    presence: "online",
    lastSeenAt: new Date(),
  });

  const rawInvite = generateOpaqueToken(24);
  await RoomInvitation.create({
    roomId: room._id,
    tokenHash: hashToken(rawInvite),
    createdBy: user._id,
    expiresAt,
  });

  await RoomEvent.create({
    roomId: room._id,
    userId: user._id,
    type: "room_created",
    payload: { mode: room.mode },
  });

  res.status(201).json({
    room,
    inviteToken: rawInvite,
    inviteUrl: `${env.APP_URL}/room/${room.code}?token=${encodeURIComponent(rawInvite)}`,
  });
});

router.post("/:code/join", requireAuth, async (req: AuthenticatedRequest, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.body?.token === "string" ? req.body.token : "";
  const displayName = typeof req.body?.displayName === "string" ? req.body.displayName.trim() : "";

  const room = await Room.findOne({ code });
  if (!room || room.status === "ended" || room.expiresAt <= new Date()) {
    res.status(410).json({ error: "This room has ended or expired." });
    return;
  }

  const user = req.user!;
  const existingMember = await RoomMember.findOne({ roomId: room._id, userId: user._id });

  // Reconnection for an already authorized member (no duplicate participant created!)
  if (existingMember) {
    existingMember.presence = "online";
    existingMember.lastSeenAt = new Date();
    existingMember.leftAt = undefined;
    if (displayName) existingMember.displayName = displayName.slice(0, 32);
    await existingMember.save();

    const members = await RoomMember.find({ roomId: room._id });
    res.json({ room, members, member: existingMember });
    return;
  }

  // Validate non-revoked, unexpired invitation token
  const invite = await RoomInvitation.findOne({
    roomId: room._id,
    tokenHash: hashToken(token),
    revokedAt: { $exists: false },
    expiresAt: { $gt: new Date() },
  });
  if (!invite) {
    res.status(403).json({ error: "Invalid or expired invitation link." });
    return;
  }

  // Atomic 2-participant enforcement in MongoDB
  const updatedRoom = await Room.findOneAndUpdate(
    { _id: room._id, status: { $ne: "ended" }, memberCount: { $lt: 2 } },
    { $inc: { memberCount: 1 }, $set: { status: "active" } },
    { new: true }
  );

  if (!updatedRoom) {
    res.status(403).json({ error: "This room is full (maximum 2 participants)." });
    return;
  }

  const partnerMember = await RoomMember.create({
    roomId: room._id,
    userId: user._id,
    role: "partner",
    displayName: displayName || user.name,
    city: user.city,
    presence: "online",
    lastSeenAt: new Date(),
  });

  await RoomEvent.create({
    roomId: room._id,
    userId: user._id,
    type: "member_joined",
    payload: { displayName: partnerMember.displayName },
  });

  const members = await RoomMember.find({ roomId: room._id });
  getIO()?.to(`room:${room.code}`).emit("room:updated", { room: updatedRoom, members });
  res.json({ room: updatedRoom, members, member: partnerMember });
});

router.get("/:code", requireAuth, async (req: AuthenticatedRequest, res) => {
  const code = String(req.params.code).toUpperCase();
  const room = await Room.findOne({ code });
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (room.status === "ended") {
    res.status(410).json({
      ended: true,
      error: "Your room has closed, but your memories stay with you. ❤️",
    });
    return;
  }

  const membership = await RoomMember.findOne({ roomId: room._id, userId: req.user!._id });
  if (!membership) {
    res.status(403).json({ error: "You are not a member of this private room." });
    return;
  }

  const members = await RoomMember.find({ roomId: room._id });
  const games = await GameState.find({ roomId: room._id });
  res.json({ room, members, games });
});

router.post("/:code/activity", requireAuth, async (req: AuthenticatedRequest, res) => {
  const code = String(req.params.code).toUpperCase();
  const activeActivity = typeof req.body?.activeActivity === "string" ? req.body.activeActivity.slice(0, 48) : "lobby";
  const room = await Room.findOne({ code, status: { $ne: "ended" } });
  if (!room) {
    res.status(404).json({ error: "Active room not found." });
    return;
  }
  const membership = await RoomMember.findOne({ roomId: room._id, userId: req.user!._id });
  if (!membership) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  room.activeActivity = activeActivity;
  await room.save();
  getIO()?.to(`room:${room.code}`).emit("room:activity", { activeActivity });
  res.json({ room });
});

router.post("/:code/leave", requireAuth, async (req: AuthenticatedRequest, res) => {
  const code = String(req.params.code).toUpperCase();
  const room = await Room.findOne({ code });
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  await RoomMember.updateOne(
    { roomId: room._id, userId: req.user!._id },
    { $set: { presence: "offline", leftAt: new Date() } }
  );
  const members = await RoomMember.find({ roomId: room._id });
  getIO()?.to(`room:${room.code}`).emit("room:presence", { members });
  res.json({ ok: true });
});

router.post("/:code/end", requireAuth, async (req: AuthenticatedRequest, res) => {
  const code = String(req.params.code).toUpperCase();
  const room = await Room.findOne({ code });
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (String(room.ownerId) !== String(req.user!._id)) {
    res.status(403).json({ error: "Only the room owner can permanently end this room." });
    return;
  }

  // Idempotent permanent end (never deletes Memory / MemoryFile records!)
  if (room.status !== "ended") {
    const now = new Date();
    room.status = "ended";
    room.endedAt = now;
    room.activeActivity = "lobby";
    await room.save();

    await RoomInvitation.updateMany(
      { roomId: room._id, revokedAt: { $exists: false } },
      { $set: { revokedAt: now } }
    );
    await RoomMember.updateMany(
      { roomId: room._id },
      { $set: { presence: "offline" } }
    );
    await RoomEvent.create({
      roomId: room._id,
      userId: req.user!._id,
      type: "room_ended",
      payload: {},
    });
  }

  getIO()?.to(`room:${room.code}`).emit("room:ended", {
    message: "Your room has closed, but your memories stay with you. ❤️",
  });
  res.json({
    ended: true,
    message: "Your room has closed, but your memories stay with you. ❤️",
  });
});

export default router;
