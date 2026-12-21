import { Router } from "express";
import { z } from "zod";
import { Memory, MemoryFile } from "../models/memory.js";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth.js";
import { deleteCloudinaryAsset } from "../services/cloudinary.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const userId = req.user!._id;
  const memories = await Memory.find({
    $or: [{ userId }, { partnerUserId: userId }],
  })
    .populate("files")
    .sort({ createdAt: -1 });
  res.json({ memories });
});

router.post("/", requireAuth, async (req: AuthenticatedRequest, res) => {
  const schema = z.object({
    type: z.enum(["photo", "scrapbook", "artwork", "coloring", "letter"]),
    title: z.string().min(1).max(120),
    note: z.string().max(2000).optional(),
    tags: z.array(z.string()).max(10).optional(),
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
    userId: req.user!._id,
    partnerUserId: parsed.data.partnerUserId || undefined,
    roomId: parsed.data.roomId || undefined,
    type: parsed.data.type,
    title: parsed.data.title.trim(),
    note: parsed.data.note?.trim(),
    tags: parsed.data.tags || [],
    files: parsed.data.fileIds || [],
  });

  if (parsed.data.fileIds?.length) {
    await MemoryFile.updateMany(
      { _id: { $in: parsed.data.fileIds }, userId: req.user!._id },
      { $set: { memoryId: memory._id } }
    );
  }

  const populated = await memory.populate("files");
  res.status(201).json({ memory: populated });
});

router.delete("/:id", requireAuth, async (req: AuthenticatedRequest, res) => {
  const memory = await Memory.findById(req.params.id);
  if (!memory) {
    res.status(404).json({ error: "Memory not found." });
    return;
  }
  if (String(memory.userId) !== String(req.user!._id)) {
    res.status(403).json({ error: "Only the memory creator can permanently delete it." });
    return;
  }

  if (memory.files.length > 0) {
    const files = await MemoryFile.find({ _id: { $in: memory.files }, userId: req.user!._id });
    for (const f of files) {
      await deleteCloudinaryAsset(f.publicId, f.resourceType);
      await f.deleteOne();
    }
  }
  await memory.deleteOne();
  res.json({ deleted: true });
});

export default router;
