import type { Request, Response } from "express";
import { Router } from "express";
import { z } from "zod";
import { MemoryFile } from "../models/memory.js";
import { Room, RoomMember } from "../models/room.js";
import { resolveOwner } from "./memories.js";
import {
  buildSignedUploadParams,
  buildThumbnailUrl,
  deleteCloudinaryAsset,
} from "../services/cloudinary.js";

const router = Router();

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB

router.post("/sign", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }

  const schema = z.object({
    folderKind: z.enum(["users", "rooms", "memories"]).default("memories"),
    roomId: z.string().optional(),
    resourceType: z.enum(["image", "video"]).default("image"),
    bytes: z.number().int().positive().max(MAX_BYTES).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid upload request or file exceeds 20MB limit." });
    return;
  }

  if (parsed.data.folderKind === "rooms" && parsed.data.roomId && owner.userId) {
    const room = await Room.findById(parsed.data.roomId);
    if (!room) {
      res.status(404).json({ error: "Room not found." });
      return;
    }
    const isMember = await RoomMember.exists({ roomId: room._id, userId: owner.userId });
    if (!isMember) {
      res.status(403).json({ error: "Not authorized to upload to this room." });
      return;
    }
  }

  try {
    const signed = buildSignedUploadParams({
      folderKind: parsed.data.folderKind,
      ownerId: owner.userId || owner.clientId || "guest",
      roomId: parsed.data.roomId,
      resourceType: parsed.data.resourceType,
    });
    res.json(signed);
  } catch (err) {
    res.status(503).json({ error: (err as Error).message });
  }
});

router.post("/files", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }

  const schema = z.object({
    publicId: z.string().min(3),
    secureUrl: z.string().url().startsWith("https://"),
    resourceType: z.enum(["image", "video", "raw"]).default("image"),
    format: z.string().min(1).max(16),
    bytes: z.number().int().positive().max(MAX_BYTES),
    width: z.number().int().positive().optional(),
    height: z.number().int().positive().optional(),
    folder: z.string().min(1),
    roomId: z.string().optional(),
    memoryId: z.string().optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid Cloudinary media metadata." });
    return;
  }

  const thumbnailUrl =
    parsed.data.resourceType !== "raw"
      ? buildThumbnailUrl(parsed.data.publicId, parsed.data.resourceType)
      : undefined;

  const file = await MemoryFile.create({
    userId: owner.userId || undefined,
    clientId: owner.clientId || undefined,
    roomId: parsed.data.roomId || undefined,
    memoryId: parsed.data.memoryId || undefined,
    publicId: parsed.data.publicId,
    secureUrl: parsed.data.secureUrl,
    thumbnailUrl,
    resourceType: parsed.data.resourceType,
    format: parsed.data.format,
    bytes: parsed.data.bytes,
    width: parsed.data.width,
    height: parsed.data.height,
    folder: parsed.data.folder,
  });

  res.status(201).json({ file });
});

router.get("/files", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }
  const files = await MemoryFile.find(
    owner.userId ? { userId: owner.userId } : { clientId: owner.clientId }
  ).sort({ createdAt: -1 });
  res.json({ files });
});

router.delete("/files/:id", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }
  const file = await MemoryFile.findById(req.params.id);
  if (!file) {
    res.status(404).json({ error: "Media file not found." });
    return;
  }
  const owns =
    (owner.userId && file.userId && String(file.userId) === owner.userId) ||
    (owner.clientId && file.clientId && file.clientId === owner.clientId);
  if (!owns) {
    res.status(403).json({ error: "Forbidden: you do not own this media file." });
    return;
  }

  await deleteCloudinaryAsset(file.publicId, file.resourceType);
  await file.deleteOne();
  res.json({ deleted: true });
});

export default router;
