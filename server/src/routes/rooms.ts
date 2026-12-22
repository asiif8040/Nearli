import crypto from "crypto";
import { Router } from "express";
import {
  createRoom,
  endRoom,
  hydrateRoomFromDb,
  joinRoom,
  persistRoomToDb,
  pullSignals,
  pushSignal,
  sanitizeRoom,
  touchMemberHeartbeat,
  updateRoomState,
  verifyToken,
  type ExperienceMode,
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

router.post("/", async (req, res) => {
  try {
    const body = req.body ?? {};
    const mode: ExperienceMode = body.mode === "friends" ? "friends" : "couple";
    const displayName = typeof body.displayName === "string" ? body.displayName : "";
    const city = typeof body.city === "string" ? body.city : undefined;

    const { room, memberId } = createRoom(mode, displayName, city);
    await persistRoomToDb(room);

    res.status(201).json({
      room: sanitizeRoom(room),
      inviteToken: room.inviteToken,
      memberId,
    });
  } catch {
    res.status(500).json({ error: "Unable to create private room right now." });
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

  if (memberId) {
    const updated = touchMemberHeartbeat(code, token, memberId, false);
    if (updated) await persistRoomToDb(updated);
  }

  res.json({ room: sanitizeRoom(room) });
});

router.post("/:code/join", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const displayName = typeof body.displayName === "string" ? body.displayName : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : undefined;
  const city = typeof body.city === "string" ? body.city : undefined;

  await hydrateRoomFromDb(code);
  const result = joinRoom(code, token, displayName, memberId, city);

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

  await persistRoomToDb(result.room);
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

  await hydrateRoomFromDb(code);
  const room = touchMemberHeartbeat(code, token, memberId, offline);
  if (!room) {
    res.status(404).json({ ok: false });
    return;
  }

  await persistRoomToDb(room);
  const sanitized = sanitizeRoom(room);
  getIO()?.to(`room:${room.code}`).emit("room:updated", { room: sanitized });
  res.json({ ok: true, room: sanitized });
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

  const result = updateRoomState(code, token, memberId, { message, activeActivity });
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

  await persistRoomToDb(result.room);
  const sanitized = sanitizeRoom(result.room);
  getIO()?.to(`room:${result.room.code}`).emit("room:updated", { room: sanitized });
  res.json({ room: sanitized });
});

router.post("/:code/end", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";

  await hydrateRoomFromDb(code);
  const result = endRoom(code, token, memberId);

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

  await persistRoomToDb(result.room);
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

  await hydrateRoomFromDb(code);
  const result = pullSignals(code, token, memberId);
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

  await hydrateRoomFromDb(code);
  const result = pushSignal(code, token, senderId, kind, body.payload ?? null);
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

  if (!room.twoCastlesState || !isValidCastlesState(room.twoCastlesState)) {
    room.twoCastlesState = createInitialCastlesState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    room.twoCastlesState.players[0].name = room.members[0]?.name || "Player 1";
    room.twoCastlesState.players[1].name = room.members[1]?.name || "Player 2";
  }

  await persistRoomToDb(room);
  res.json({
    castlesState: room.twoCastlesState,
    memberCount: room.members.length,
  });
});

router.post("/:code/two-castles", async (req, res) => {
  const code = String(req.params.code).toUpperCase();
  const body = req.body ?? {};
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = body.action as string;

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    res.status(403).json({ error: "Not a member of this room." });
    return;
  }
  const slot = slotIdx as 0 | 1;

  if (!room.twoCastlesState || !isValidCastlesState(room.twoCastlesState)) {
    room.twoCastlesState = createInitialCastlesState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  }

  room.twoCastlesState.players[0].name = room.members[0]?.name || "Player 1";
  room.twoCastlesState.players[1].name = room.members[1]?.name || "Player 2";

  if (action === "attack") {
    const r = performAttackAction(room.twoCastlesState, slot, body.choice as AttackChoiceId);
    if (r.error) {
      res.status(400).json({ error: r.error });
      return;
    }
    room.twoCastlesState = r.state;
  } else if (action === "defence") {
    const r = performDefenceAction(room.twoCastlesState, slot, body.choice as DefenceChoiceId);
    if (r.error) {
      res.status(400).json({ error: r.error });
      return;
    }
    room.twoCastlesState = r.state;
  } else if (action === "repair") {
    const r = performRepairAction(room.twoCastlesState, slot, body.choice as RepairChoiceId);
    if (r.error) {
      res.status(400).json({ error: r.error });
      return;
    }
    room.twoCastlesState = r.state;
  } else if (action === "upgrade") {
    const r = performUpgradeCastle(room.twoCastlesState, slot);
    if (r.error) {
      res.status(400).json({ error: r.error });
      return;
    }
    room.twoCastlesState = r.state;
  } else if (action === "end-turn") {
    const r = performEndTurn(room.twoCastlesState, slot);
    if (r.error) {
      res.status(400).json({ error: r.error });
      return;
    }
    room.twoCastlesState = r.state;
  } else if (action === "love-message") {
    if (room.twoCastlesState.winner === slot && typeof body.message === "string") {
      room.twoCastlesState.victoryMessage = body.message.trim().slice(0, 140);
    }
  } else if (action === "reset") {
    room.twoCastlesState = createInitialCastlesState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    res.status(400).json({ error: "Invalid action." });
    return;
  }

  await persistRoomToDb(room);
  const payload = { castlesState: room.twoCastlesState, memberCount: room.members.length };
  getIO()?.to(`room:${room.code}`).emit("game:two-castles", payload);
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
    await persistRoomToDb(room);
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

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    res.status(403).json({ error: "Not a member of this room." });
    return;
  }
  const slot = slotIdx as 0 | 1;

  if (!room.ludoState) {
    room.ludoState = createInitialLudoState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  }
  room.ludoState.players[0].name = room.members[0]?.name || "Player 1";
  room.ludoState.players[1].name = room.members[1]?.name || "Player 2";

  if (action === "select-color") {
    const color = body.color as LudoColor;
    if (color === "red" || color === "green" || color === "yellow" || color === "blue") {
      room.ludoState = applySelectColor(room.ludoState, slot, color);
    }
  } else if (action === "confirm") {
    room.ludoState = applyConfirmPlayer(room.ludoState, slot);
  } else if (action === "roll") {
    const serverRoll = crypto.randomInt(1, 7);
    room.ludoState = applyRollDice(room.ludoState, slot, serverRoll);
  } else if (action === "move") {
    const tokenIndex = Number(body.tokenIndex);
    if (Number.isInteger(tokenIndex) && tokenIndex >= 0 && tokenIndex <= 3) {
      room.ludoState = applyMoveToken(room.ludoState, slot, tokenIndex);
    }
  } else if (action === "restart") {
    room.ludoState = createInitialLudoState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    res.status(400).json({ error: "Invalid action." });
    return;
  }

  await persistRoomToDb(room);
  const payload = { ludoState: room.ludoState, memberCount: room.members.length };
  getIO()?.to(`room:${room.code}`).emit("game:ludo", payload);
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
    await persistRoomToDb(room);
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

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    res.status(403).json({ error: "Not a member of this room." });
    return;
  }
  const slot = slotIdx as 0 | 1;

  if (!room.ticTacToeState) {
    room.ticTacToeState = createInitialTTTState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  }
  room.ticTacToeState.players[0].name = room.members[0]?.name || "Player 1";
  room.ticTacToeState.players[1].name = room.members[1]?.name || "Player 2";

  if (action === "move") {
    const index = Number(body.index);
    room.ticTacToeState = applyTTTMove(room.ticTacToeState, slot, index);
  } else if (action === "next-round") {
    room.ticTacToeState = applyTTTNextRound(room.ticTacToeState);
  } else if (action === "reset") {
    room.ticTacToeState = applyTTTResetMatch(room.ticTacToeState);
  } else if (action === "mode") {
    const mode = body.mode as TTTMode;
    if (mode === "classic" || mode === "bo3" || mode === "bo5") {
      room.ticTacToeState = applyTTTChangeMode(room.ticTacToeState, mode);
    }
  } else {
    res.status(400).json({ error: "Invalid action." });
    return;
  }

  await persistRoomToDb(room);
  const payload = { tttState: room.ticTacToeState, memberCount: room.members.length };
  getIO()?.to(`room:${room.code}`).emit("game:tictactoe", payload);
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
    await persistRoomToDb(room);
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

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    res.status(403).json({ error: "Not a member of this room." });
    return;
  }
  const slot = slotIdx as 0 | 1;

  if (!room.dotsState) {
    room.dotsState = createInitialDotsState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2",
      6
    );
  }
  room.dotsState.players[0].name = room.members[0]?.name || "Player 1";
  room.dotsState.players[1].name = room.members[1]?.name || "Player 2";

  if (action === "size") {
    const size = Number(body.dots) as DotsSize;
    if (size === 4 || size === 5 || size === 6) {
      room.dotsState = applyDotsSize(room.dotsState, size);
    }
  } else if (action === "color") {
    if (typeof body.colorId === "string") {
      room.dotsState = applyDotsColor(room.dotsState, slot, body.colorId);
    }
  } else if (action === "start") {
    room.dotsState = applyDotsStart(room.dotsState);
  } else if (action === "claim") {
    const type = body.edgeType === "v" ? "v" : "h";
    const r = Number(body.r);
    const c = Number(body.c);
    room.dotsState = applyDotsClaimEdge(room.dotsState, slot, type, r, c);
  } else if (action === "rematch") {
    room.dotsState = applyDotsRematch(room.dotsState);
  } else if (action === "setup") {
    room.dotsState = createInitialDotsState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2",
      room.dotsState.dots
    );
  } else {
    res.status(400).json({ error: "Invalid action." });
    return;
  }

  await persistRoomToDb(room);
  const payload = { dotsState: room.dotsState, memberCount: room.members.length };
  getIO()?.to(`room:${room.code}`).emit("game:dots", payload);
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
    await persistRoomToDb(room);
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

  const room = await hydrateRoomFromDb(code);
  if (!room) {
    res.status(404).json({ error: "Room not found." });
    return;
  }
  if (!verifyToken(room.inviteToken, token)) {
    res.status(403).json({ error: "Forbidden." });
    return;
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    res.status(403).json({ error: "Not a member of this room." });
    return;
  }
  const slot = slotIdx as 0 | 1;

  if (!room.memoryState) {
    room.memoryState = createInitialMemoryState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  }
  room.memoryState.players[0].name = room.members[0]?.name || "Player 1";
  room.memoryState.players[1].name = room.members[1]?.name || "Player 2";

  if (action === "config") {
    if (body.difficulty && body.difficulty in DIFFICULTY_CONFIGS) {
      const diff = body.difficulty as MemoryDifficulty;
      room.memoryState.difficulty = diff;
      room.memoryState.specialCards = DIFFICULTY_CONFIGS[diff].defaultSpecial;
      room.memoryState.timeLeftSec = DIFFICULTY_CONFIGS[diff].timeLimitSec;
    }
    if (body.mode === "turns" || body.mode === "race" || body.mode === "head2head") {
      room.memoryState.mode = body.mode as MemoryMode;
    }
    if (typeof body.theme === "string") {
      room.memoryState.theme = body.theme as MemoryThemeId;
    }
    if (typeof body.challengeId === "string") {
      room.memoryState.challengeId = body.challengeId;
    }
    if (typeof body.specialCards === "boolean") {
      room.memoryState.specialCards = body.specialCards;
    }
  } else if (action === "start") {
    room.memoryState = applyMemoryStart(room.memoryState);
  } else if (action === "flip") {
    const cardId = Number(body.cardId);
    if (Number.isInteger(cardId)) {
      room.memoryState = applyMemoryFlip(room.memoryState, slot, cardId);
    }
  } else if (action === "resolve") {
    room.memoryState = applyMemoryResolveMismatch(room.memoryState);
  } else if (action === "powerup") {
    room.memoryState = applyMemoryPowerUp(room.memoryState, slot, body.powerUp as PowerUpId);
  } else if (action === "setup") {
    room.memoryState = createInitialMemoryState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    res.status(400).json({ error: "Invalid action." });
    return;
  }

  await persistRoomToDb(room);
  const payload = { memoryState: room.memoryState, memberCount: room.members.length };
  getIO()?.to(`room:${room.code}`).emit("game:memory", payload);
  res.json(payload);
});

export default router;
