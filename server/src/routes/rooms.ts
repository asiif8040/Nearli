import crypto from "crypto";
import { Router } from "express";
import { z } from "zod";
import { env } from "../config/env.js";
import { inviteEmailRateLimiter } from "../middleware/auth.js";
import { sendPartnerInviteEmail } from "../services/email.js";
import {
  awardLoveMeterEvent,
  getLoveMeterSummary,
  processSharedPlayHeartbeat,
  resolveCoupleIdForRoom,
} from "../services/loveMeterService.js";
import {
  createRoom,
  endRoom,
  hydrateRoomFromDb,
  joinRoom,
  pullSignals,
  pushSignal,
  sanitizeRoom,
  touchMemberHeartbeat,
  updateRoomGameField,
  updateRoomState,
  verifyToken,
  type ExperienceMode,
  type GameStateField,
  type RoomRecord,
  type SignalMessage,
} from "../services/roomRecordStore.js";
import {
  createInitialCastlesState,
  performAttackAction,
  performDefenceAction,
  performEndTurn,
  performRepairAction,
  performUpgradeCastle,
  type AttackChoiceId,
  type DefenceChoiceId,
  type RepairChoiceId,
} from "../engines/twoCastlesEngine.js";
import {
  addSharedItem,
  advanceChapterReveal,
  completeChapterAndAdvance,
  createInitialOurFutureState,
  finishExperience,
  navigateChapter,
  projectOurFutureForViewer,
  startOurFutureExperience,
  submitChapterAnswers,
  updateVisionBoard,
  type OurFutureState,
} from "../engines/ourFutureEngine.js";
import {
  applyConfirmPlayer,
  applyMoveToken,
  applyRollDice,
  applySelectColor,
  createInitialLudoState,
  type LudoColor,
} from "../engines/ludoEngine.js";
import {
  applyTTTChangeMode,
  applyTTTMove,
  applyTTTNextRound,
  applyTTTResetMatch,
  createInitialTTTState,
  type TTTMode,
} from "../engines/ticTacToeEngine.js";
import {
  applyDotsClaimEdge,
  applyDotsColor,
  applyDotsRematch,
  applyDotsSize,
  applyDotsStart,
  createInitialDotsState,
  type DotsSize,
} from "../engines/dotsAndBoxesEngine.js";
import {
  DIFFICULTY_CONFIGS,
  applyMemoryFlip,
  applyMemoryPowerUp,
  applyMemoryResolveMismatch,
  applyMemoryStart,
  createInitialMemoryState,
  type MemoryDifficulty,
  type MemoryMode,
  type MemoryThemeId,
  type PowerUpId,
} from "../engines/memoryEngine.js";
import { getIO } from "../realtime/socket.js";

const router = Router();

const ENDED_MESSAGE =
  "This little world has come to an end for now. But you can always create another one together. ❤️";

const ALLOWED_SIGNAL_KINDS = new Set<SignalMessage["kind"]>([
  "offer",
  "answer",
  "candidate",
  "ready",
  "hangup",
  "camera-state",
]);

function isValidCastlesState(s: unknown): boolean {
  if (!s || typeof s !== "object") return false;
  const st = s as { players?: Array<Record<string, unknown>> };
  if (!Array.isArray(st.players) || st.players.length !== 2) return false;
  return st.players.every(
    (p) =>
      p &&
      typeof p.level === "number" &&
      typeof p.defense === "number" &&
      typeof p.hp === "number" &&
      typeof p.maxHp === "number" &&
      typeof p.hasActedThisTurn === "boolean" &&
      typeof p.walls === "number" &&
      typeof p.archerTowers === "number"
  );
}

const partnerEmailSchema = z.string().trim().email().max(160);

router.post("/", async (req, res) => {
  try {
    const body = req.body ?? {};
    const mode: ExperienceMode = body.mode === "friends" ? "friends" : "couple";
    const displayName = typeof body.displayName === "string" ? body.displayName : "";
    const city = typeof body.city === "string" ? body.city : undefined;
    const rawPartnerEmail = typeof body.partnerEmail === "string" ? body.partnerEmail.trim() : "";

    if (rawPartnerEmail) {
      const validEmail = partnerEmailSchema.safeParse(rawPartnerEmail);
      if (!validEmail.success) {
        res.status(400).json({ error: "Please enter a valid partner email address." });
        return;
      }
    }

    const { room, memberId } = await createRoom(mode, displayName, city);

    let emailInvite:
      | {
          attempted: boolean;
          delivered: boolean;
          sandboxed: boolean;
          recipient?: string;
          error?: string;
        }
      | undefined;

    if (rawPartnerEmail) {
      const appUrl = env.APP_URL.replace(/\/+$/, "");
      const inviteUrl = `${appUrl}/room/${room.code}?token=${encodeURIComponent(room.inviteToken)}`;
      try {
        const emailRes = await sendPartnerInviteEmail(
          rawPartnerEmail,
          room.members[0]?.name || "Your partner",
          inviteUrl,
          room.mode
        );
        emailInvite = {
          attempted: true,
          delivered: emailRes.delivered,
          sandboxed: emailRes.sandboxed,
          recipient: rawPartnerEmail,
          ...(emailRes.skipped ? { error: emailRes.error || "Email service is not configured." } : {}),
        };
      } catch {
        emailInvite = {
          attempted: true,
          delivered: false,
          sandboxed: false,
          recipient: rawPartnerEmail,
          error: "Room created, but invitation email could not be delivered. Share the link below or retry.",
        };
      }
    }

    res.status(201).json({
      room: sanitizeRoom(room),
      inviteToken: room.inviteToken,
      memberId,
      ...(emailInvite ? { emailInvite } : {}),
    });
  } catch {
    res.status(500).json({ error: "Unable to create private room right now." });
  }
});

router.post("/:code/invite-email", inviteEmailRateLimiter, async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const rawEmail = typeof body.recipientEmail === "string" ? body.recipientEmail.trim() : "";

  const parsedEmail = partnerEmailSchema.safeParse(rawEmail);
  if (!parsedEmail.success) {
    res.status(400).json({ error: "Please enter a valid recipient email address." });
    return;
  }

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found or expired." });
    return;
  }
  if (room.ended) {
    res.status(410).json({ ended: true, error: ENDED_MESSAGE });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Invalid invitation token." });
    return;
  }
  const member = room.members.find((m) => m.id === memberId);
  if (!member) {
    res.status(403).json({ error: "Only room participants can send room invitations." });
    return;
  }

  const appUrl = env.APP_URL.replace(/\/+$/, "");
  const inviteUrl = `${appUrl}/room/${room.code}?token=${encodeURIComponent(room.inviteToken)}`;
  try {
    const emailRes = await sendPartnerInviteEmail(
      parsedEmail.data,
      member.name,
      inviteUrl,
      room.mode
    );
    if (emailRes.skipped) {
      res.status(503).json({
        delivered: false,
        sandboxed: false,
        error: emailRes.error || "Email service is not configured.",
      });
      return;
    }
    res.json({
      delivered: emailRes.delivered,
      sandboxed: emailRes.sandboxed,
      recipient: parsedEmail.data,
    });
  } catch {
    res.status(502).json({
      delivered: false,
      sandboxed: false,
      error: "Could not deliver invitation email. Please copy and share the invite link directly.",
    });
  }
});

router.get("/:code", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const memberId = typeof req.query.memberId === "string" ? req.query.memberId : "";

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found or expired." });
    return;
  }
  if (room.ended) {
    res.status(410).json({ ended: true, error: ENDED_MESSAGE });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Invalid invitation token." });
    return;
  }

  let activeRoom = room;
  if (memberId) {
    const updated = await touchMemberHeartbeat(code, token, memberId, false);
    if (updated) activeRoom = updated;
  }

  res.json({ room: sanitizeRoom(activeRoom) });
});

router.post("/:code/join", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const displayName = typeof body.displayName === "string" ? body.displayName : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : undefined;
  const city = typeof body.city === "string" ? body.city : undefined;

  const result = await joinRoom(code, token, displayName, memberId, city);

  if (result.status === "not_found") {
    res.status(404).json({ error: "This room has expired or does not exist." });
    return;
  }
  if (result.status === "forbidden") {
    res.status(403).json({ error: "A valid invitation link is required to enter this room." });
    return;
  }
  if (result.status === "full") {
    res.status(403).json({
      error: "This room is full. NEARLI rooms are strictly limited to two people.",
    });
    return;
  }
  if (result.status !== "ok") {
    res.status(400).json({ error: "Unable to join room." });
    return;
  }

  const sanitized = sanitizeRoom(result.room);
  getIO()?.to(`room:${result.room.code}`).emit("room:updated", { room: sanitized });

  res.json({
    room: sanitized,
    memberId: result.memberId,
  });
});

router.post("/:code/heartbeat", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const offline = Boolean(body.offline);

  const room = await touchMemberHeartbeat(code, token, memberId, offline);
  if (!room) {
    res.status(404).json({ ok: false });
    return;
  }

  const sanitized = sanitizeRoom(room);
  getIO()?.to(`room:${room.code}`).emit("room:updated", { room: sanitized });

  if (!offline) {
    await processSharedPlayHeartbeat(room, memberId).catch(() => {});
  }

  res.json({ ok: true, room: sanitized });
});

router.get("/:code/love-meter", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const memberId = typeof req.query.memberId === "string" ? req.query.memberId : "";

  const room = await hydrateRoomFromDb(code);
  if (!room || room.ended) {
    res.status(room?.ended ? 410 : 404).json({ error: room?.ended ? "Room has ended." : "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }
  if (!room.members.some((m) => m.id === memberId)) {
    res.status(403).json({ error: "Only authorized room participants may access the Love Meter." });
    return;
  }

  const coupleId = resolveCoupleIdForRoom(room);
  const meter = await getLoveMeterSummary(coupleId);
  res.json({ meter });
});

router.post("/:code/state", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const existing = await hydrateRoomFromDb(code);
  if (existing?.ended) {
    res.status(410).json({ ended: true, error: ENDED_MESSAGE });
    return;
  }

  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const message = typeof body.message === "string" ? body.message : undefined;
  const activeActivity =
    typeof body.activeActivity === "string" ? body.activeActivity : undefined;

  const result = await updateRoomState(code, token, memberId, { message, activeActivity });
  if (result.status === "not_found") {
    res.status(404).json({ error: "Room not found or expired." });
    return;
  }
  if (result.status === "forbidden") {
    res.status(403).json({ error: "Not authorized for this room." });
    return;
  }
  if (result.status !== "ok") {
    res.status(400).json({ error: "Unable to update room." });
    return;
  }

  const sanitized = sanitizeRoom(result.room);
  getIO()?.to(`room:${result.room.code}`).emit("room:updated", { room: sanitized });
  res.json({ room: sanitized });
});

router.post("/:code/end", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";

  const result = await endRoom(code, token, memberId);

  if (result.status === "not_found") {
    res.status(404).json({ error: "Room not found or expired." });
    return;
  }
  if (result.status === "forbidden") {
    res.status(403).json({ error: "Only the room creator can permanently end this room." });
    return;
  }
  if (result.status !== "ended") {
    res.status(400).json({ error: "Unable to end room." });
    return;
  }

  getIO()?.to(`room:${result.room.code}`).emit("room:ended", {
    ended: true,
    message: ENDED_MESSAGE,
  });
  res.json({ ended: true, message: ENDED_MESSAGE });
});

router.get("/:code/signal", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const memberId = typeof req.query.memberId === "string" ? req.query.memberId : "";

  const result = await pullSignals(code, token, memberId);
  if (result.status === "not_found") {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (result.status === "forbidden") {
    res.status(403).json({ error: "Not authorized for signalling." });
    return;
  }
  if (result.status !== "ok") {
    res.status(400).json({ error: "Unable to pull signals." });
    return;
  }

  res.json({ signals: result.signals });
});

router.post("/:code/signal", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const senderId = typeof body.senderId === "string" ? body.senderId : "";
  const kind = body.kind as SignalMessage["kind"];

  if (!ALLOWED_SIGNAL_KINDS.has(kind)) {
    res.status(400).json({ error: "Invalid signal kind." });
    return;
  }

  const result = await pushSignal(code, token, senderId, kind, body.payload ?? null);
  if (result.status === "not_found") {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (result.status === "forbidden") {
    res.status(403).json({ error: "Not authorized for signalling." });
    return;
  }
  if (result.status !== "ok") {
    res.status(400).json({ error: "Unable to pull signals." });
    return;
  }

  getIO()?.to(`room:${code}`).emit("webrtc:signal", {
    senderId,
    kind,
    payload: body.payload ?? null,
  });

  res.json({ ok: true });
});

async function runGameMutation<K extends GameStateField>(
  code: string,
  token: string,
  memberId: string,
  field: K,
  mutate: (
    room: RoomRecord,
    slot: 0 | 1
  ) => { nextState?: RoomRecord[K]; error?: string; status?: number }
): Promise<
  | { ok: true; room: RoomRecord }
  | { ok: false; status: number; error: string }
> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const room = await hydrateRoomFromDb(code);
    if (!room || room.ended) {
      return { ok: false, status: 404, error: "Room not found." };
    }
    if (!verifyToken(room.inviteToken, token)) {
      return { ok: false, status: 403, error: "Forbidden." };
    }
    const slotIdx = room.members.findIndex((m) => m.id === memberId);
    if (slotIdx !== 0 && slotIdx !== 1) {
      return { ok: false, status: 403, error: "Not a member of this room." };
    }

    const res = mutate(room, slotIdx as 0 | 1);
    if (res.error) {
      return { ok: false, status: res.status || 400, error: res.error };
    }
    const saved = await updateRoomGameField(code, field, room.version, res.nextState);
    if (saved) {
      return { ok: true, room: saved };
    }
  }
  return { ok: false, status: 409, error: "Concurrent room update conflict. Please retry." };
}

// ---------------- TWO CASTLES ----------------
router.get("/:code/two-castles", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  let castlesState = room.twoCastlesState;
  if (!castlesState || !isValidCastlesState(castlesState)) {
    castlesState = createInitialCastlesState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
    await updateRoomGameField(code, "twoCastlesState", room.version, castlesState);
  } else {
    castlesState.players[0].name = room.members[0]?.name || "Player 1";
    castlesState.players[1].name = room.members[1]?.name || "Player 2";
  }

  res.json({
    castlesState,
    memberCount: room.members.length,
  });
});

router.post("/:code/two-castles", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = body.action as string;

  let prevCastlesWinner: 0 | 1 | null = null;
  const result = await runGameMutation(code, token, memberId, "twoCastlesState", (room, slot) => {
    let state =
      room.twoCastlesState && isValidCastlesState(room.twoCastlesState)
        ? room.twoCastlesState
        : createInitialCastlesState(
            room.members[0]?.name || "Player 1",
            room.members[1]?.name || "Player 2"
          );
    prevCastlesWinner = state.winner;
    state = {
      ...state,
      players: [
        { ...state.players[0], name: room.members[0]?.name || "Player 1" },
        { ...state.players[1], name: room.members[1]?.name || "Player 2" },
      ],
    };

    if (action === "attack") {
      const r = performAttackAction(state, slot, body.choice as AttackChoiceId);
      return r.error ? { error: r.error } : { nextState: r.state };
    }
    if (action === "defence") {
      const r = performDefenceAction(state, slot, body.choice as DefenceChoiceId);
      return r.error ? { error: r.error } : { nextState: r.state };
    }
    if (action === "repair") {
      const r = performRepairAction(state, slot, body.choice as RepairChoiceId);
      return r.error ? { error: r.error } : { nextState: r.state };
    }
    if (action === "upgrade") {
      const r = performUpgradeCastle(state, slot);
      return r.error ? { error: r.error } : { nextState: r.state };
    }
    if (action === "end-turn") {
      const r = performEndTurn(state, slot);
      return r.error ? { error: r.error } : { nextState: r.state };
    }
    if (action === "love-message") {
      if (state.winner === slot && typeof body.message === "string") {
        state.victoryMessage = body.message.trim().slice(0, 140);
      }
      return { nextState: state };
    }
    if (action === "reset") {
      return {
        nextState: createInitialCastlesState(
          room.members[0]?.name || "Player 1",
          room.members[1]?.name || "Player 2"
        ),
      };
    }
    return { error: "Invalid action." };
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  const nextCastles = result.room.twoCastlesState;
  if (prevCastlesWinner === null && nextCastles && nextCastles.winner !== null) {
    const coupleId = resolveCoupleIdForRoom(result.room);
    await awardLoveMeterEvent({
      coupleId,
      roomCode: result.room.code,
      actorMemberId: memberId,
      eventType: "game_completed",
      sourceActivity: "two-castles",
      label: "Completed Two Castles match",
      idempotencyKey: `${coupleId}:two-castles:${result.room.code}:t${nextCastles.turn}:w${nextCastles.winner}`,
    }).catch(() => {});
  }

  const payload = {
    castlesState: result.room.twoCastlesState,
    memberCount: result.room.members.length,
  };
  getIO()?.to(`room:${result.room.code}`).emit("game:two-castles", payload);
  res.json(payload);
});

// ---------------- LUDO ----------------
router.get("/:code/ludo", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  if (!room.ludoState) {
    room.ludoState = createInitialLudoState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
    await updateRoomGameField(code, "ludoState", room.version, room.ludoState);
  } else {
    room.ludoState.players[0].name = room.members[0]?.name || "Player 1";
    room.ludoState.players[1].name = room.members[1]?.name || "Player 2";
  }

  res.json({ ludoState: room.ludoState, memberCount: room.members.length });
});

router.post("/:code/ludo", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = body.action as string;

  let prevLudoWinner: 0 | 1 | null = null;
  const result = await runGameMutation(code, token, memberId, "ludoState", (room, slot) => {
    let state =
      room.ludoState ||
      createInitialLudoState(
        room.members[0]?.name || "Player 1",
        room.members[1]?.name || "Player 2"
      );
    prevLudoWinner = state.winnerSlot;
    state = {
      ...state,
      players: [
        { ...state.players[0], name: room.members[0]?.name || "Player 1" },
        { ...state.players[1], name: room.members[1]?.name || "Player 2" },
      ],
    };

    if (action === "select-color") {
      const color = body.color as LudoColor;
      if (color === "red" || color === "green" || color === "yellow" || color === "blue") {
        state = applySelectColor(state, slot, color);
      }
      return { nextState: state };
    }
    if (action === "confirm") return { nextState: applyConfirmPlayer(state, slot) };
    if (action === "roll") {
      const serverRoll = crypto.randomInt(1, 7);
      return { nextState: applyRollDice(state, slot, serverRoll) };
    }
    if (action === "move") {
      const tokenIndex = Number(body.tokenIndex);
      if (Number.isInteger(tokenIndex) && tokenIndex >= 0 && tokenIndex <= 3) {
        state = applyMoveToken(state, slot, tokenIndex);
      }
      return { nextState: state };
    }
    if (action === "restart") {
      return {
        nextState: createInitialLudoState(
          room.members[0]?.name || "Player 1",
          room.members[1]?.name || "Player 2"
        ),
      };
    }
    return { error: "Invalid action." };
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  const nextLudo = result.room.ludoState;
  if (prevLudoWinner === null && nextLudo && nextLudo.winnerSlot !== null) {
    const coupleId = resolveCoupleIdForRoom(result.room);
    await awardLoveMeterEvent({
      coupleId,
      roomCode: result.room.code,
      actorMemberId: memberId,
      eventType: "game_completed",
      sourceActivity: "ludo",
      label: "Completed Ludo match",
      idempotencyKey: `${coupleId}:ludo:${result.room.code}:w${nextLudo.winnerSlot}:r${nextLudo.rollCount}`,
    }).catch(() => {});
  }

  const payload = { ludoState: result.room.ludoState, memberCount: result.room.members.length };
  getIO()?.to(`room:${result.room.code}`).emit("game:ludo", payload);
  res.json(payload);
});

// ---------------- TIC-TAC-TOE ----------------
router.get("/:code/tictactoe", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  if (!room.ticTacToeState) {
    room.ticTacToeState = createInitialTTTState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
    await updateRoomGameField(code, "ticTacToeState", room.version, room.ticTacToeState);
  } else {
    room.ticTacToeState.players[0].name = room.members[0]?.name || "Player 1";
    room.ticTacToeState.players[1].name = room.members[1]?.name || "Player 2";
  }

  res.json({ tttState: room.ticTacToeState, memberCount: room.members.length });
});

router.post("/:code/tictactoe", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = body.action as string;

  let prevTttStatus: string = "playing";
  const result = await runGameMutation(code, token, memberId, "ticTacToeState", (room, slot) => {
    let state =
      room.ticTacToeState ||
      createInitialTTTState(
        room.members[0]?.name || "Player 1",
        room.members[1]?.name || "Player 2"
      );
    prevTttStatus = state.status;
    state = {
      ...state,
      players: [
        { ...state.players[0], name: room.members[0]?.name || "Player 1" },
        { ...state.players[1], name: room.members[1]?.name || "Player 2" },
      ],
    };

    if (action === "move") {
      return { nextState: applyTTTMove(state, slot, Number(body.index)) };
    }
    if (action === "next-round") return { nextState: applyTTTNextRound(state) };
    if (action === "reset") return { nextState: applyTTTResetMatch(state) };
    if (action === "mode") {
      const mode = body.mode as TTTMode;
      if (mode === "classic" || mode === "bo3" || mode === "bo5") {
        state = applyTTTChangeMode(state, mode);
      }
      return { nextState: state };
    }
    return { error: "Invalid action." };
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  const nextTtt = result.room.ticTacToeState;
  if (
    prevTttStatus === "playing" &&
    nextTtt &&
    (nextTtt.status === "won" || nextTtt.status === "draw" || nextTtt.status === "match_won")
  ) {
    const coupleId = resolveCoupleIdForRoom(result.room);
    await awardLoveMeterEvent({
      coupleId,
      roomCode: result.room.code,
      actorMemberId: memberId,
      eventType: "game_completed",
      sourceActivity: "tic-tac-toe",
      label: "Completed Tic-Tac-Toe round",
      idempotencyKey: `${coupleId}:tictactoe:${result.room.code}:r${nextTtt.round}:${nextTtt.scores[0]}-${nextTtt.scores[1]}-${nextTtt.scores.draws}`,
    }).catch(() => {});
  }

  const payload = { tttState: result.room.ticTacToeState, memberCount: result.room.members.length };
  getIO()?.to(`room:${result.room.code}`).emit("game:tictactoe", payload);
  res.json(payload);
});

// ---------------- DOTS & BOXES ----------------
router.get("/:code/dots", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  if (!room.dotsState) {
    room.dotsState = createInitialDotsState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2",
      6
    );
    await updateRoomGameField(code, "dotsState", room.version, room.dotsState);
  } else {
    room.dotsState.players[0].name = room.members[0]?.name || "Player 1";
    room.dotsState.players[1].name = room.members[1]?.name || "Player 2";
  }

  res.json({ dotsState: room.dotsState, memberCount: room.members.length });
});

router.post("/:code/dots", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = body.action as string;

  let prevDotsWinner: 0 | 1 | "draw" | null = null;
  const result = await runGameMutation(code, token, memberId, "dotsState", (room, slot) => {
    let state =
      room.dotsState ||
      createInitialDotsState(
        room.members[0]?.name || "Player 1",
        room.members[1]?.name || "Player 2",
        6
      );
    prevDotsWinner = state.winnerSlot;
    state = {
      ...state,
      players: [
        { ...state.players[0], name: room.members[0]?.name || "Player 1" },
        { ...state.players[1], name: room.members[1]?.name || "Player 2" },
      ],
    };

    if (action === "size") {
      const size = Number(body.dots) as DotsSize;
      if (size === 4 || size === 5 || size === 6) state = applyDotsSize(state, size);
      return { nextState: state };
    }
    if (action === "color") {
      if (typeof body.colorId === "string") state = applyDotsColor(state, slot, body.colorId);
      return { nextState: state };
    }
    if (action === "start") return { nextState: applyDotsStart(state) };
    if (action === "claim") {
      const type = body.edgeType === "v" ? "v" : "h";
      return { nextState: applyDotsClaimEdge(state, slot, type, Number(body.r), Number(body.c)) };
    }
    if (action === "rematch") return { nextState: applyDotsRematch(state) };
    if (action === "setup") {
      return {
        nextState: createInitialDotsState(
          room.members[0]?.name || "Player 1",
          room.members[1]?.name || "Player 2",
          state.dots
        ),
      };
    }
    return { error: "Invalid action." };
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  const nextDots = result.room.dotsState;
  if (prevDotsWinner === null && nextDots && nextDots.winnerSlot !== null) {
    const coupleId = resolveCoupleIdForRoom(result.room);
    await awardLoveMeterEvent({
      coupleId,
      roomCode: result.room.code,
      actorMemberId: memberId,
      eventType: "game_completed",
      sourceActivity: "dots-and-boxes",
      label: "Completed Dots & Boxes match",
      idempotencyKey: `${coupleId}:dots:${result.room.code}:r${nextDots.round}:${nextDots.matchWins[0]}-${nextDots.matchWins[1]}-${nextDots.matchWins.draws}`,
    }).catch(() => {});
  }

  const payload = { dotsState: result.room.dotsState, memberCount: result.room.members.length };
  getIO()?.to(`room:${result.room.code}`).emit("game:dots", payload);
  res.json(payload);
});

// ---------------- MEMORY CHALLENGE ----------------
router.get("/:code/memory", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  if (!room.memoryState) {
    room.memoryState = createInitialMemoryState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
    await updateRoomGameField(code, "memoryState", room.version, room.memoryState);
  } else {
    room.memoryState.players[0].name = room.members[0]?.name || "Player 1";
    room.memoryState.players[1].name = room.members[1]?.name || "Player 2";
  }

  res.json({ memoryState: room.memoryState, memberCount: room.members.length });
});

router.post("/:code/memory", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = body.action as string;

  let prevMemoryWinner: 0 | 1 | "draw" | null = null;
  const result = await runGameMutation(code, token, memberId, "memoryState", (room, slot) => {
    let state =
      room.memoryState ||
      createInitialMemoryState(
        room.members[0]?.name || "Player 1",
        room.members[1]?.name || "Player 2"
      );
    prevMemoryWinner = state.winnerSlot;
    state = {
      ...state,
      players: [
        { ...state.players[0], name: room.members[0]?.name || "Player 1" },
        { ...state.players[1], name: room.members[1]?.name || "Player 2" },
      ],
    };

    if (action === "config") {
      const next = { ...state };
      if (body.difficulty && body.difficulty in DIFFICULTY_CONFIGS) {
        const diff = body.difficulty as MemoryDifficulty;
        next.difficulty = diff;
        next.specialCards = DIFFICULTY_CONFIGS[diff].defaultSpecial;
        next.timeLeftSec = DIFFICULTY_CONFIGS[diff].timeLimitSec;
      }
      if (body.mode === "turns" || body.mode === "race" || body.mode === "head2head") {
        next.mode = body.mode as MemoryMode;
      }
      if (typeof body.theme === "string") next.theme = body.theme as MemoryThemeId;
      if (typeof body.challengeId === "string") next.challengeId = body.challengeId;
      if (typeof body.specialCards === "boolean") next.specialCards = body.specialCards;
      return { nextState: next };
    }
    if (action === "start") return { nextState: applyMemoryStart(state) };
    if (action === "flip") {
      const cardId = Number(body.cardId);
      if (Number.isInteger(cardId)) state = applyMemoryFlip(state, slot, cardId);
      return { nextState: state };
    }
    if (action === "resolve") return { nextState: applyMemoryResolveMismatch(state) };
    if (action === "powerup") {
      return { nextState: applyMemoryPowerUp(state, slot, body.powerUp as PowerUpId) };
    }
    if (action === "setup") {
      return {
        nextState: createInitialMemoryState(
          room.members[0]?.name || "Player 1",
          room.members[1]?.name || "Player 2"
        ),
      };
    }
    return { error: "Invalid action." };
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  const nextMem = result.room.memoryState;
  if (prevMemoryWinner === null && nextMem && nextMem.winnerSlot !== null) {
    const coupleId = resolveCoupleIdForRoom(result.room);
    await awardLoveMeterEvent({
      coupleId,
      roomCode: result.room.code,
      actorMemberId: memberId,
      eventType: "game_completed",
      sourceActivity: "memory-challenge",
      label: "Completed Memory Challenge",
      idempotencyKey: `${coupleId}:memory-game:${result.room.code}:s${nextMem.players[0].score}-${nextMem.players[1].score}`,
    }).catch(() => {});
  }

  const payload = { memoryState: result.room.memoryState, memberCount: result.room.members.length };
  getIO()?.to(`room:${result.room.code}`).emit("game:memory", payload);
  res.json(payload);
});

async function emitOurFutureToRoom(room: RoomRecord, state: OurFutureState) {
  const io = getIO();
  if (!io) return;
  const sockets = await io.in(`room:${room.code}`).fetchSockets();
  for (const sock of sockets) {
    const sockMemberId = sock.data?.memberId as string | undefined;
    if (!sockMemberId) continue;
    const slotIdx = room.members.findIndex((m) => m.id === sockMemberId);
    if (slotIdx !== 0 && slotIdx !== 1) continue;
    sock.emit("game:our-future", {
      ourFutureState: projectOurFutureForViewer(state, slotIdx as 0 | 1),
      memberCount: room.members.length,
    });
  }
}

router.get("/:code/our-future", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const token = typeof req.query.token === "string" ? req.query.token : "";
  const memberId = typeof req.query.memberId === "string" ? req.query.memberId : "";

  const room = await hydrateRoomFromDb(code);
  if (!room || room.ended) {
    res.status(room?.ended ? 410 : 404).json({ error: room?.ended ? "Room has ended." : "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    res.status(403).json({ error: "Only authorized room participants may access this experience." });
    return;
  }

  let state = room.ourFutureState;
  if (!state) {
    state = createInitialOurFutureState(
      room.members[0]?.name || "Partner 1",
      room.members[1]?.name || "Partner 2"
    );
    await updateRoomGameField(code, "ourFutureState", room.version, state);
  } else {
    state = {
      ...state,
      players: [
        { name: room.members[0]?.name || "Partner 1" },
        { name: room.members[1]?.name || "Partner 2" },
      ],
    };
  }

  res.json({
    ourFutureState: projectOurFutureForViewer(state, slotIdx as 0 | 1),
    memberCount: room.members.length,
  });
});

router.post("/:code/our-future", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = typeof body.action === "string" ? body.action : "";

  let completedChapterIdx: number | null = null;
  const result = await runGameMutation(code, token, memberId, "ourFutureState", (room, slot) => {
    let state =
      room.ourFutureState ||
      createInitialOurFutureState(
        room.members[0]?.name || "Partner 1",
        room.members[1]?.name || "Partner 2"
      );

    state = {
      ...state,
      players: [
        { name: room.members[0]?.name || "Partner 1" },
        { name: room.members[1]?.name || "Partner 2" },
      ],
    };

    if (action === "start") {
      return { nextState: startOurFutureExperience(state) };
    }
    if (action === "submit_chapter") {
      return submitChapterAnswers(
        state,
        slot,
        Number(body.chapterIndex),
        body.answers,
        typeof body.customNote === "string" ? body.customNote : undefined
      );
    }
    if (action === "advance_reveal") {
      return advanceChapterReveal(state, Number(body.chapterIndex));
    }
    if (action === "complete_chapter") {
      const idx = Number(body.chapterIndex);
      const prevState = state.chapters[idx]?.machineState;
      const out = completeChapterAndAdvance(state, idx, body.advance !== false);
      if (out.nextState && prevState !== "completed" && out.nextState.chapters[idx]?.machineState === "completed") {
        completedChapterIdx = idx;
      }
      return out;
    }
    if (action === "navigate_chapter") {
      return navigateChapter(state, Number(body.targetIndex), Boolean(body.skipCurrent));
    }
    if (action === "finish") {
      return { nextState: finishExperience(state) };
    }
    if (action === "add_shared_item") {
      return addSharedItem(state, slot, {
        kind: body.kind,
        chapterIndex: typeof body.chapterIndex === "number" ? body.chapterIndex : undefined,
        text: typeof body.text === "string" ? body.text : undefined,
        routine: Array.isArray(body.routine) ? body.routine : undefined,
      });
    }
    if (action === "update_board") {
      return { nextState: updateVisionBoard(state, body.patch ?? {}) };
    }
    if (action === "replay") {
      return {
        nextState: createInitialOurFutureState(
          room.members[0]?.name || "Partner 1",
          room.members[1]?.name || "Partner 2"
        ),
      };
    }
    return { error: "Invalid action." };
  });

  if (!result.ok) {
    res.status(result.status).json({ error: result.error });
    return;
  }

  const nextState = result.room.ourFutureState!;
  const viewerSlot = result.room.members.findIndex((m) => m.id === memberId) === 0 ? 0 : 1;
  await emitOurFutureToRoom(result.room, nextState);

  if (completedChapterIdx !== null) {
    const chTitle = nextState.chapters[completedChapterIdx]?.title || `Chapter ${completedChapterIdx + 1}`;
    const coupleId = resolveCoupleIdForRoom(result.room);
    await awardLoveMeterEvent({
      coupleId,
      roomCode: result.room.code,
      actorMemberId: memberId,
      eventType: "our_future_chapter_completed",
      sourceActivity: "our-future-together",
      label: `Completed "${chTitle}"`,
      idempotencyKey: `${coupleId}:our-future:chapter:${completedChapterIdx}`,
    }).catch(() => {});
  }

  res.json({
    ourFutureState: projectOurFutureForViewer(nextState, viewerSlot),
    memberCount: result.room.members.length,
  });
});

export default router;
