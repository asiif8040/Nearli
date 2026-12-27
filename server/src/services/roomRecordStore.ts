import crypto from "crypto";
import mongoose from "mongoose";
import type { LudoGameState } from "../engines/ludoEngine.js";
import type { TicTacToeState } from "../engines/ticTacToeEngine.js";
import type { DotsState } from "../engines/dotsAndBoxesEngine.js";
import type { MemoryState } from "../engines/memoryEngine.js";
import type { TwoCastlesState } from "../engines/twoCastlesEngine.js";
import type { OurFutureState } from "../engines/ourFutureEngine.js";

export type ExperienceMode = "couple" | "friends";
export type PresenceStatus = "online" | "reconnecting" | "offline";

export interface RoomMember {
  id: string;
  name: string;
  city?: string;
  joinedAt: number;
  lastSeenAt: number;
  explicitOffline?: boolean;
}

export interface RoomMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  createdAt: number;
}

export interface SignalMessage {
  id: string;
  senderId: string;
  targetId: string | "other";
  kind: "offer" | "answer" | "candidate" | "ready" | "hangup" | "camera-state";
  payload: unknown;
  createdAt: number;
}

export interface RoomRecord {
  code: string;
  coupleId?: string;
  inviteToken: string;
  mode: ExperienceMode;
  version?: number;
  createdAt: number;
  expiresAt: number;
  ttlExpireAt?: Date;
  members: RoomMember[];
  messages: RoomMessage[];
  ludoState?: LudoGameState;
  ticTacToeState?: TicTacToeState;
  dotsState?: DotsState;
  memoryState?: MemoryState;
  twoCastlesState?: TwoCastlesState;
  ourFutureState?: OurFutureState;
  activeActivity: string;
  ended?: boolean;
  endedAt?: number;
}

export type GameStateField =
  | "ludoState"
  | "ticTacToeState"
  | "dotsState"
  | "memoryState"
  | "twoCastlesState"
  | "ourFutureState";

export const ACTIVE_ROOM_TTL_MS = 24 * 60 * 60 * 1000;
export const ENDED_ROOM_RETENTION_MS = 24 * 60 * 60 * 1000;
const MAX_MEMBERS = 2;

/**
 * Ephemeral in-memory WebRTC HTTP-fallback signal queue only.
 * Never holds durable room/game state and is never persisted to MongoDB.
 */
const ephemeralSignals = new Map<string, SignalMessage[]>();

function getRoomsCollection() {
  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error("MongoDB connection is not ready.");
  }
  return mongoose.connection.db.collection<RoomRecord>("rooms");
}

export function isRoomExpired(room: Pick<RoomRecord, "expiresAt" | "ttlExpireAt">, now = Date.now()): boolean {
  if (room.ttlExpireAt instanceof Date) {
    return room.ttlExpireAt.getTime() <= now;
  }
  if (typeof room.ttlExpireAt === "string" || typeof room.ttlExpireAt === "number") {
    const t = new Date(room.ttlExpireAt).getTime();
    if (!Number.isNaN(t)) return t <= now;
  }
  return room.expiresAt <= now;
}

function generateRoomCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return code;
}

export function verifyToken(expected: string, provided: string): boolean {
  if (!expected || !provided) return false;
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(provided, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function stripMongoId(doc: RoomRecord & { _id?: unknown }): RoomRecord {
  const { _id, ...clean } = doc;
  void _id;
  return clean;
}

export async function createRoom(
  mode: ExperienceMode,
  creatorName: string,
  creatorCity?: string
): Promise<{ room: RoomRecord; memberId: string }> {
  const col = getRoomsCollection();
  const now = Date.now();
  const memberId = crypto.randomBytes(12).toString("hex");
  const inviteToken = crypto.randomBytes(18).toString("base64url");
  const cleanName = creatorName.trim().slice(0, 28) || "Host";
  const cleanCity = creatorCity?.trim().slice(0, 32) || undefined;

  for (let attempt = 0; attempt < 5; attempt++) {
    const code = generateRoomCode();
    const expiresAt = now + ACTIVE_ROOM_TTL_MS;
    const room: RoomRecord = {
      code,
      coupleId: `room:${code}`,
      inviteToken,
      mode,
      version: 1,
      createdAt: now,
      expiresAt,
      ttlExpireAt: new Date(expiresAt),
      members: [
        {
          id: memberId,
          name: cleanName,
          city: cleanCity,
          joinedAt: now,
          lastSeenAt: now,
        },
      ],
      messages: [
        {
          id: crypto.randomBytes(6).toString("hex"),
          senderId: "system",
          senderName: "NEARLI",
          text: `Private ${mode === "couple" ? "Couple" : "Friends"} Mode room created. Share your invite link to bring your person in.`,
          createdAt: now,
        },
      ],
      activeActivity: "lobby",
    };

    try {
      const existing = await col.findOne({ code }, { projection: { _id: 1 } });
      if (existing) continue;
      await col.insertOne(room);
      return { room, memberId };
    } catch (err) {
      if ((err as { code?: number })?.code === 11000) continue;
      throw err;
    }
  }

  throw new Error("Unable to allocate unique room code.");
}

export async function hydrateRoomFromDb(code: string): Promise<RoomRecord | null> {
  const col = getRoomsCollection();
  const upper = code.toUpperCase();
  const doc = await col.findOne({ code: upper });
  if (!doc) return null;
  if (isRoomExpired(doc)) {
    return null;
  }
  return stripMongoId(doc as RoomRecord & { _id?: unknown });
}

/**
 * Targeted field-level game-state persistence with optimistic concurrency control.
 */
export async function updateRoomGameField<K extends GameStateField>(
  code: string,
  field: K,
  expectedVersion: number | undefined,
  nextState: RoomRecord[K]
): Promise<RoomRecord | null> {
  const col = getRoomsCollection();
  const upper = code.toUpperCase();
  const now = Date.now();
  const nextExp = now + ACTIVE_ROOM_TTL_MS;

  const filter: Record<string, unknown> = {
    code: upper,
    ended: { $ne: true },
  };
  if (expectedVersion !== undefined) {
    filter.$or = [{ version: expectedVersion }, { version: { $exists: false } }];
  }

  const updated = await col.findOneAndUpdate(
    filter,
    {
      $set: {
        [field]: nextState,
        expiresAt: nextExp,
        ttlExpireAt: new Date(nextExp),
      },
      $inc: { version: 1 },
    },
    { returnDocument: "after" }
  );

  return updated ? stripMongoId(updated as RoomRecord & { _id?: unknown }) : null;
}

export async function joinRoom(
  code: string,
  token: string,
  displayName: string,
  existingMemberId?: string,
  city?: string
): Promise<
  | { status: "ok"; room: RoomRecord; memberId: string }
  | { status: "not_found" | "forbidden" | "full" }
> {
  const col = getRoomsCollection();
  const upper = code.toUpperCase();
  const existingRoom = await hydrateRoomFromDb(upper);
  if (!existingRoom || existingRoom.ended) return { status: "not_found" };
  if (!verifyToken(existingRoom.inviteToken, token)) return { status: "forbidden" };

  const now = Date.now();
  const nextExp = now + ACTIVE_ROOM_TTL_MS;

  if (existingMemberId) {
    const existingMember = existingRoom.members.find((m) => m.id === existingMemberId);
    if (existingMember) {
      const setFields: Record<string, unknown> = {
        "members.$.lastSeenAt": now,
        "members.$.explicitOffline": false,
        expiresAt: nextExp,
        ttlExpireAt: new Date(nextExp),
      };
      if (displayName.trim()) {
        setFields["members.$.name"] = displayName.trim().slice(0, 28);
      }
      if (city?.trim()) {
        setFields["members.$.city"] = city.trim().slice(0, 32);
      }

      const updated = await col.findOneAndUpdate(
        {
          code: upper,
          ended: { $ne: true },
          "members.id": existingMemberId,
        },
        {
          $set: setFields,
          $inc: { version: 1 },
        },
        { returnDocument: "after" }
      );
      if (!updated) return { status: "not_found" };
      return {
        status: "ok",
        room: stripMongoId(updated as RoomRecord & { _id?: unknown }),
        memberId: existingMember.id,
      };
    }
  }

  const memberId = crypto.randomBytes(12).toString("hex");
  const cleanName = displayName.trim().slice(0, 28) || "Guest";
  const cleanCity = city?.trim().slice(0, 32) || undefined;
  const newMember: RoomMember = {
    id: memberId,
    name: cleanName,
    city: cleanCity,
    joinedAt: now,
    lastSeenAt: now,
  };
  const joinMsg: RoomMessage = {
    id: crypto.randomBytes(6).toString("hex"),
    senderId: "system",
    senderName: "NEARLI",
    text: `${cleanName} joined the room. You're both here!`,
    createdAt: now,
  };

  // Atomic 2-person cap enforced at the MongoDB query level
  const updated = await col.findOneAndUpdate(
    {
      code: upper,
      ended: { $ne: true },
      $expr: { $lt: [{ $size: "$members" }, MAX_MEMBERS] },
    },
    {
      $push: {
        members: newMember,
        messages: { $each: [joinMsg], $slice: -80 },
      },
      $set: {
        expiresAt: nextExp,
        ttlExpireAt: new Date(nextExp),
      },
      $inc: { version: 1 },
    },
    { returnDocument: "after" }
  );

  if (!updated) {
    const latest = await hydrateRoomFromDb(upper);
    if (!latest || latest.ended) return { status: "not_found" };
    if (latest.members.length >= MAX_MEMBERS) return { status: "full" };
    return { status: "not_found" };
  }

  return {
    status: "ok",
    room: stripMongoId(updated as RoomRecord & { _id?: unknown }),
    memberId,
  };
}

export async function updateRoomState(
  code: string,
  token: string,
  memberId: string,
  payload: { message?: string; activeActivity?: string }
): Promise<{ status: "ok"; room: RoomRecord } | { status: "not_found" | "forbidden" }> {
  const col = getRoomsCollection();
  const upper = code.toUpperCase();
  const existing = await hydrateRoomFromDb(upper);
  if (!existing || existing.ended) return { status: "not_found" };
  if (!verifyToken(existing.inviteToken, token)) return { status: "forbidden" };

  const member = existing.members.find((m) => m.id === memberId);
  if (!member) return { status: "forbidden" };

  const now = Date.now();
  const nextExp = now + ACTIVE_ROOM_TTL_MS;
  const setFields: Record<string, unknown> = {
    "members.$.lastSeenAt": now,
    "members.$.explicitOffline": false,
    expiresAt: nextExp,
    ttlExpireAt: new Date(nextExp),
  };
  if (payload.activeActivity) {
    setFields.activeActivity = payload.activeActivity.slice(0, 40);
  }

  const updateDoc: Record<string, unknown> = {
    $set: setFields,
    $inc: { version: 1 },
  };

  if (payload.message) {
    const text = payload.message.trim().slice(0, 400);
    if (text) {
      updateDoc.$push = {
        messages: {
          $each: [
            {
              id: crypto.randomBytes(6).toString("hex"),
              senderId: member.id,
              senderName: member.name,
              text,
              createdAt: now,
            },
          ],
          $slice: -80,
        },
      };
    }
  }

  const updated = await col.findOneAndUpdate(
    {
      code: upper,
      ended: { $ne: true },
      "members.id": memberId,
    },
    updateDoc,
    { returnDocument: "after" }
  );

  if (!updated) return { status: "not_found" };
  return { status: "ok", room: stripMongoId(updated as RoomRecord & { _id?: unknown }) };
}

export async function pushSignal(
  code: string,
  token: string,
  senderId: string,
  kind: SignalMessage["kind"],
  payload: unknown
): Promise<{ status: "ok" } | { status: "not_found" | "forbidden" }> {
  const upper = code.toUpperCase();
  const room = await hydrateRoomFromDb(upper);
  if (!room || room.ended) return { status: "not_found" };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };
  const sender = room.members.find((m) => m.id === senderId);
  if (!sender) return { status: "forbidden" };

  const targetMember = room.members.find((m) => m.id !== senderId);
  const cutoff = Date.now() - 60_000;
  const list = (ephemeralSignals.get(upper) ?? []).filter((s) => s.createdAt > cutoff);
  list.push({
    id: crypto.randomBytes(6).toString("hex"),
    senderId,
    targetId: targetMember ? targetMember.id : "other",
    kind,
    payload,
    createdAt: Date.now(),
  });
  ephemeralSignals.set(upper, list.slice(-120));
  return { status: "ok" };
}

export async function pullSignals(
  code: string,
  token: string,
  memberId: string
): Promise<{ status: "ok"; signals: SignalMessage[] } | { status: "not_found" | "forbidden" }> {
  const upper = code.toUpperCase();
  const room = await hydrateRoomFromDb(upper);
  if (!room || room.ended) return { status: "not_found" };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };
  const member = room.members.find((m) => m.id === memberId);
  if (!member) return { status: "forbidden" };

  const list = ephemeralSignals.get(upper) ?? [];
  const incoming: SignalMessage[] = [];
  const remaining: SignalMessage[] = [];

  for (const sig of list) {
    if (sig.senderId !== memberId && (sig.targetId === memberId || sig.targetId === "other")) {
      incoming.push(sig);
    } else {
      remaining.push(sig);
    }
  }

  if (remaining.length > 0) {
    ephemeralSignals.set(upper, remaining);
  } else {
    ephemeralSignals.delete(upper);
  }
  return { status: "ok", signals: incoming };
}

export async function endRoom(
  code: string,
  token: string,
  memberId: string
): Promise<
  | { status: "ended"; room: RoomRecord }
  | { status: "not_found" | "forbidden" }
> {
  const col = getRoomsCollection();
  const upper = code.toUpperCase();
  const room = await hydrateRoomFromDb(upper);
  if (!room) return { status: "not_found" };
  if (room.ended) return { status: "ended", room };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };
  const owner = room.members[0];
  if (!owner || owner.id !== memberId) return { status: "forbidden" };

  const now = Date.now();
  const rotatedToken = crypto.randomBytes(24).toString("base64url");
  const updated = await col.findOneAndUpdate(
    {
      code: upper,
      ended: { $ne: true },
      "members.0.id": memberId,
    },
    {
      $set: {
        ended: true,
        endedAt: now,
        activeActivity: "lobby",
        inviteToken: rotatedToken,
        ttlExpireAt: new Date(now + ENDED_ROOM_RETENTION_MS),
      },
      $inc: { version: 1 },
    },
    { returnDocument: "after" }
  );

  ephemeralSignals.delete(upper);
  if (!updated) {
    const latest = await hydrateRoomFromDb(upper);
    if (latest?.ended) return { status: "ended", room: latest };
    return { status: "not_found" };
  }
  return { status: "ended", room: stripMongoId(updated as RoomRecord & { _id?: unknown }) };
}

export function computePresence(member: RoomMember, now = Date.now()): PresenceStatus {
  if (member.explicitOffline) return "offline";
  const elapsed = now - member.lastSeenAt;
  if (elapsed <= 10_000) return "online";
  if (elapsed <= 28_000) return "reconnecting";
  return "offline";
}

export async function touchMemberHeartbeat(
  code: string,
  token: string,
  memberId: string,
  offline = false
): Promise<RoomRecord | null> {
  const col = getRoomsCollection();
  const upper = code.toUpperCase();
  const room = await hydrateRoomFromDb(upper);
  if (!room || room.ended) return null;
  if (!verifyToken(room.inviteToken, token)) return null;
  if (!room.members.some((m) => m.id === memberId)) return null;

  const now = Date.now();
  const nextExp = now + ACTIVE_ROOM_TTL_MS;
  const updated = await col.findOneAndUpdate(
    {
      code: upper,
      ended: { $ne: true },
      "members.id": memberId,
    },
    {
      $set: {
        "members.$.lastSeenAt": now,
        "members.$.explicitOffline": offline,
        expiresAt: nextExp,
        ttlExpireAt: new Date(nextExp),
      },
    },
    { returnDocument: "after" }
  );

  return updated ? stripMongoId(updated as RoomRecord & { _id?: unknown }) : null;
}

export function sanitizeRoom(room: RoomRecord) {
  const now = Date.now();
  return {
    code: room.code,
    mode: room.mode,
    status: room.ended ? "ended" : room.members.length >= MAX_MEMBERS ? "active" : "waiting",
    createdAt: room.createdAt,
    expiresAt: room.expiresAt,
    ownerId: room.members[0]?.id || null,
    ended: Boolean(room.ended),
    endedAt: room.endedAt || null,
    members: room.members.map((m) => ({
      id: m.id,
      name: m.name,
      city: m.city,
      joinedAt: m.joinedAt,
      lastSeenAt: m.lastSeenAt,
      presence: computePresence(m, now),
    })),
    messages: room.messages,
    activeActivity: room.activeActivity,
    capacity: MAX_MEMBERS,
  };
}
