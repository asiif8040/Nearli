import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { generateIceServers } from "../services/turn.js";

const router = Router();

router.post("/ice-servers", requireAuth, async (_req, res) => {
  try {
    const result = await generateIceServers(3600);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: (err as Error).message });
  }
});

export default router;
