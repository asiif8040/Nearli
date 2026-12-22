import { Router } from "express";
import { SESSION_COOKIE_NAME } from "../middleware/auth.js";
import { Session } from "../models/auth.js";
import { hydrateRoomFromDb, verifyToken } from "../services/roomRecordStore.js";
import { generateIceServers } from "../services/turn.js";
import { hashToken } from "../utils/crypto.js";

const router = Router();

router.post("/ice-servers", async (req, res) => {
  try {
    let authorized = false;

    const rawToken = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    if (rawToken) {
      const session = await Session.findOne({
        tokenHash: hashToken(rawToken),
        revokedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
      });
      if (session) authorized = true;
    }

    if (!authorized) {
      const roomCode = typeof req.body?.roomCode === "string" ? req.body.roomCode : "";
      const token = typeof req.body?.token === "string" ? req.body.token : "";
      if (roomCode && token) {
        const room = await hydrateRoomFromDb(roomCode);
        if (room && !room.ended && verifyToken(room.inviteToken, token)) {
          authorized = true;
        }
      }
    }

    if (!authorized) {
      res.status(401).json({ error: "Authorization required for ICE servers." });
      return;
    }

    const result = await generateIceServers(3600);
    res.json(result);
  } catch (err) {
    res.status(502).json({ error: (err as Error).message });
  }
});

export default router;
