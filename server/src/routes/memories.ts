import type { Request, Response } from "express";
import { Router } from "express";
import { z } from "zod";
import { Session, User } from "../models/auth.js";
import { Memory, MemoryFile, type IMemory } from "../models/memory.js";
import { SESSION_COOKIE_NAME } from "../middleware/auth.js";
import { deleteCloudinaryAsset } from "../services/cloudinary.js";
import { hashToken } from "../utils/crypto.js";

const router = Router();

export async function resolveOwner(
  req: Request
): Promise<{ userId?: string; clientId?: string } | null> {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
  if (rawToken) {
    const session = await Session.findOne({
      tokenHash: hashToken(rawToken),
      revokedAt: { $exists: false },
      expiresAt: { $gt: new Date() },
    });
    if (session) {
      const user = await User.findById(session.userId);
      if (user) return { userId: String(user._id) };
    }
  }

  const headerId = req.headers["x-nearli-client-id"];
  const clientId = typeof headerId === "string" ? headerId.trim() : "";
  if (clientId && /^[a-zA-Z0-9_-]{8,80}$/.test(clientId)) {
    return { clientId };
  }
  return null;
}

function ownerFilter(owner: { userId?: string; clientId?: string }) {
  if (owner.userId) {
    return { $or: [{ userId: owner.userId }, { partnerUserId: owner.userId }] };
  }
  return { clientId: owner.clientId };
}

function isOwnerOf(doc: IMemory, owner: { userId?: string; clientId?: string }): boolean {
  if (owner.userId && doc.userId && String(doc.userId) === owner.userId) return true;
  if (owner.clientId && doc.clientId && doc.clientId === owner.clientId) return true;
  return false;
}

router.get("/", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }

  const typeFilter = typeof req.query.type === "string" ? req.query.type : undefined;
  const query: Record<string, unknown> = ownerFilter(owner);
  if (typeFilter) query.type = typeFilter;

  const memories = await Memory.find(query).populate("files").sort({ createdAt: -1 });
  res.json({ memories });
});

router.post("/", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }

  const schema = z.object({
    type: z.enum(["photo", "scrapbook", "artwork", "coloring", "letter", "countdown"]),
    title: z.string().min(1).max(120),
    note: z.string().max(4000).optional(),
    tags: z.array(z.string()).max(10).optional(),
    meta: z.record(z.string(), z.unknown()).optional(),
    roomId: z.string().optional(),
    partnerUserId: z.string().optional(),
    fileIds: z.array(z.string()).max(8).optional(),
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid memory payload." });
    return;
  }

  const memory = await Memory.create({
    userId: owner.userId || undefined,
    clientId: owner.clientId || undefined,
    partnerUserId: parsed.data.partnerUserId || undefined,
    roomId: parsed.data.roomId || undefined,
    type: parsed.data.type,
    title: parsed.data.title.trim(),
    note: parsed.data.note?.trim(),
    tags: parsed.data.tags || [],
    meta: parsed.data.meta || {},
    files: parsed.data.fileIds || [],
  });

  if (parsed.data.fileIds?.length) {
    await MemoryFile.updateMany(
      { _id: { $in: parsed.data.fileIds }, ...(owner.userId ? { userId: owner.userId } : { clientId: owner.clientId }) },
      { $set: { memoryId: memory._id } }
    );
  }

  const populated = await memory.populate("files");
  res.status(201).json({ memory: populated });
});

router.patch("/:id", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }

  const memory = await Memory.findById(req.params.id);
  if (!memory) {
    res.status(404).json({ error: "Memory not found." });
    return;
  }
  if (!isOwnerOf(memory, owner)) {
    res.status(403).json({ error: "Forbidden." });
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

  if (parsed.data.title !== undefined) memory.title = parsed.data.title.trim();
  if (parsed.data.note !== undefined) memory.note = parsed.data.note.trim();
  if (parsed.data.meta !== undefined) {
    memory.meta = { ...(memory.meta || {}), ...parsed.data.meta };
  }
  await memory.save();

  const populated = await memory.populate("files");
  res.json({ memory: populated });
});

router.delete("/:id", async (req: Request, res: Response) => {
  const owner = await resolveOwner(req);
  if (!owner) {
    res.status(401).json({ error: "Authentication or client identity required." });
    return;
  }

  const memory = await Memory.findById(req.params.id);
  if (!memory) {
    res.status(404).json({ error: "Memory not found." });
    return;
  }
  if (!isOwnerOf(memory, owner)) {
    res.status(403).json({ error: "Only the memory creator can permanently delete it." });
    return;
  }

  if (memory.files.length > 0) {
    const files = await MemoryFile.find({ _id: { $in: memory.files } });
    for (const f of files) {
      await deleteCloudinaryAsset(f.publicId, f.resourceType);
      await f.deleteOne();
    }
  }
  await memory.deleteOne();
  res.json({ deleted: true });
});

export default router;
