import type { Response } from "express";
import { Router } from "express";
import mongoose from "mongoose";
import { z } from "zod";
import { Memory, MemoryFile } from "../models/memory.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { deleteCloudinaryAsset } from "../services/cloudinary.js";
import { awardLoveMeterEvent, resolveCoupleIdForRoom } from "../services/loveMeterService.js";
import { hydrateRoomFromDb, verifyToken } from "../services/roomRecordStore.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req: AuthenticatedRequest, res: Response) => {
  const ownerId = req.user!._id;
  const typeFilter = typeof req.query.type === "string" ? req.query.type : undefined;
  const query: Record<string, unknown> = { ownerId };
  if (typeFilter) query.type = typeFilter;

  const memories = await Memory.find(query)
    .populate({ path: "files", match: { ownerId } })
    .sort({ createdAt: -1 });
  res.json({ memories });
});

router.post("/", async (req: AuthenticatedRequest, res: Response) => {
  const ownerId = req.user!._id;

  const schema = z.object({
    type: z.enum(["photo", "scrapbook", "artwork", "coloring", "letter", "countdown"]),
    title: z.string().min(1).max(120),
    note: z.string().max(4000).optional(),
    tags: z.array(z.string()).max(10).optional(),
    meta: z.record(z.string(), z.unknown()).optional(),
    roomId: z.string().optional(),
    roomCode: z.string().optional(),
    token: z.string().optional(),
    memberId: z.string().optional(),
    fileIds: z.array(z.string()).max(8).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid memory payload." });
    return;
  }

  let verifiedFileIds: mongoose.Types.ObjectId[] = [];
  if (parsed.data.fileIds?.length) {
    const validIds = parsed.data.fileIds.filter((id) => mongoose.isValidObjectId(id));
    if (validIds.length !== parsed.data.fileIds.length) {
      res.status(400).json({ error: "Invalid media file reference." });
      return;
    }
    const ownedFiles = await MemoryFile.find({ _id: { $in: validIds }, ownerId }).select("_id");
    if (ownedFiles.length !== validIds.length) {
      res.status(403).json({ error: "Forbidden: one or more attached files do not belong to you." });
      return;
    }
    verifiedFileIds = ownedFiles.map((f) => f._id as mongoose.Types.ObjectId);
  }

  const roomId =
    parsed.data.roomId && mongoose.isValidObjectId(parsed.data.roomId)
      ? parsed.data.roomId
      : undefined;

  const memory = await Memory.create({
    ownerId,
    roomId,
    type: parsed.data.type,
    title: parsed.data.title.trim(),
    note: parsed.data.note?.trim(),
    tags: parsed.data.tags || [],
    meta: parsed.data.meta || {},
    files: verifiedFileIds,
  });

  if (verifiedFileIds.length > 0) {
    await MemoryFile.updateMany(
      { _id: { $in: verifiedFileIds }, ownerId },
      { $set: { memoryId: memory._id } }
    );
  }

  let loveMeterAward: Awaited<ReturnType<typeof awardLoveMeterEvent>> | null = null;
  if (parsed.data.roomCode && parsed.data.token && parsed.data.memberId) {
    const room = await hydrateRoomFromDb(parsed.data.roomCode);
    if (
      room &&
      !room.ended &&
      verifyToken(room.inviteToken, parsed.data.token) &&
      room.members.some((m) => m.id === parsed.data.memberId)
    ) {
      const coupleId = resolveCoupleIdForRoom(room);
      const isVisionBoard = parsed.data.meta?.experience === "our-future-together";
      loveMeterAward = await awardLoveMeterEvent({
        coupleId,
        roomCode: room.code,
        actorMemberId: parsed.data.memberId,
        actorUserId: ownerId,
        eventType: isVisionBoard ? "vision_board_saved" : "shared_memory_created",
        sourceActivity: isVisionBoard ? "our-future-together" : parsed.data.type,
        label: isVisionBoard
          ? "Saved Our Future Together Vision Board"
          : `Created shared ${parsed.data.type} memory`,
        idempotencyKey: isVisionBoard
          ? `${coupleId}:vision-board:${room.code}`
          : `${coupleId}:memory:${String(memory._id)}`,
      }).catch(() => null);
    }
  }

  const populated = await memory.populate({ path: "files", match: { ownerId } });
  res.status(201).json({ memory: populated, loveMeter: loveMeterAward?.meter || null });
});

router.patch("/:id", async (req: AuthenticatedRequest, res: Response) => {
  const ownerId = req.user!._id;
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ error: "Memory not found." });
    return;
  }

  const schema = z.object({
    title: z.string().min(1).max(120).optional(),
    note: z.string().max(4000).optional(),
    meta: z.record(z.string(), z.unknown()).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid update payload." });
    return;
  }

  const existing = await Memory.findOne({ _id: req.params.id, ownerId });
  if (!existing) {
    res.status(404).json({ error: "Memory not found." });
    return;
  }

  if (parsed.data.title !== undefined) existing.title = parsed.data.title.trim();
  if (parsed.data.note !== undefined) existing.note = parsed.data.note.trim();
  if (parsed.data.meta !== undefined) {
    existing.meta = { ...(existing.meta || {}), ...parsed.data.meta };
  }
  await existing.save();

  const populated = await existing.populate({ path: "files", match: { ownerId } });
  res.json({ memory: populated });
});

router.delete("/:id", async (req: AuthenticatedRequest, res: Response) => {
  const ownerId = req.user!._id;
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ error: "Memory not found." });
    return;
  }

  const memory = await Memory.findOne({ _id: req.params.id, ownerId });
  if (!memory) {
    res.status(404).json({ error: "Memory not found." });
    return;
  }

  if (memory.files.length > 0) {
    const files = await MemoryFile.find({ _id: { $in: memory.files }, ownerId });
    for (const f of files) {
      await deleteCloudinaryAsset(f.publicId, f.resourceType);
      await f.deleteOne();
    }
  }
  await memory.deleteOne();
  res.json({ deleted: true });
});

export default router;
