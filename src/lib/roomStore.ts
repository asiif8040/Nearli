import crypto from "crypto";
import { getRoomsCollection, isMongoConfigured } from "@/lib/mongodb";
import type { ExperienceMode } from "@/data/catalog";
import type { LudoGameState } from "@/lib/ludoEngine";
import type { TicTacToeState } from "@/lib/ticTacToeEngine";
import type { DotsState } from "@/lib/dotsAndBoxesEngine";
import type { MemoryState } from "@/lib/memoryEngine";
import type { TwoCastlesState } from "@/lib/twoCastlesEngine";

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
  inviteToken: string;
  mode: ExperienceMode;
  createdAt: number;
  expiresAt: number;
  members: RoomMember[];
  messages: RoomMessage[];
  signals: SignalMessage[];
  ludoState?: LudoGameState;
  ticTacToeState?: TicTacToeState;
  dotsState?: DotsState;
  memoryState?: MemoryState;
  twoCastlesState?: TwoCastlesState;
  activeActivity: string;
  ended?: boolean;
  endedAt?: number;
}

const ROOM_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours
const MAX_MEMBERS = 2;

const globalForRooms = globalThis as unknown as {
  __nearliRooms?: Map<string, RoomRecord>;
};

const rooms = globalForRooms.__nearliRooms ?? new Map<string, RoomRecord>();
globalForRooms.__nearliRooms = rooms;

function cleanupExpiredRooms() {
  const now = Date.now();
  for (const [code, room] of rooms.entries()) {
    if (room.expiresAt <= now) {
      rooms.delete(code);
    }
  }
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

export function createRoom(
  mode: ExperienceMode,
  creatorName: string,
  creatorCity?: string
): {
  room: RoomRecord;
  memberId: string;
} {
  cleanupExpiredRooms();
  let code = generateRoomCode();
  while (rooms.has(code)) {
    code = generateRoomCode();
  }
  const now = Date.now();
  const memberId = crypto.randomBytes(12).toString("hex");
  const inviteToken = crypto.randomBytes(18).toString("base64url");
  const cleanName = creatorName.trim().slice(0, 28) || "Host";
  const cleanCity = creatorCity?.trim().slice(0, 32) || undefined;

  const room: RoomRecord = {
    code,
    inviteToken,
    mode,
    createdAt: now,
    expiresAt: now + ROOM_TTL_MS,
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
    signals: [],
    activeActivity: "lobby",
  };

  rooms.set(code, room);
  return { room, memberId };
}

export function getRoom(code: string): RoomRecord | null {
  cleanupExpiredRooms();
  const room = rooms.get(code.toUpperCase());
  if (!room) return null;
  if (room.expiresAt <= Date.now()) {
    rooms.delete(code.toUpperCase());
    return null;
  }
  return room;
}

export function joinRoom(
  code: string,
  token: string,
  displayName: string,
  existingMemberId?: string
): { status: "ok"; room: RoomRecord; memberId: string } | { status: "not_found" | "forbidden" | "full" } {
  const room = getRoom(code);
  if (!room) return { status: "not_found" };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };

  const now = Date.now();

  // Reconnection for an existing member
  if (existingMemberId) {
    const existing = room.members.find((m) => m.id === existingMemberId);
    if (existing) {
      existing.lastSeenAt = now;
      existing.explicitOffline = false;
      if (displayName.trim()) {
        existing.name = displayName.trim().slice(0, 28);
      }
      return { status: "ok", room, memberId: existing.id };
    }
  }

  // Strictly enforce 2-person limit
  if (room.members.length >= MAX_MEMBERS) {
    return { status: "full" };
  }

  const memberId = crypto.randomBytes(12).toString("hex");
  const cleanName = displayName.trim().slice(0, 28) || "Guest";
  room.members.push({
    id: memberId,
    name: cleanName,
    joinedAt: now,
    lastSeenAt: now,
  });

  room.messages.push({
    id: crypto.randomBytes(6).toString("hex"),
    senderId: "system",
    senderName: "NEARLI",
    text: `${cleanName} joined the room. You're both here!`,
    createdAt: now,
  });

  return { status: "ok", room, memberId };
}

export function updateRoomState(
  code: string,
  token: string,
  memberId: string,
  payload: { message?: string; activeActivity?: string }
): { status: "ok"; room: RoomRecord } | { status: "not_found" | "forbidden" } {
  const room = getRoom(code);
  if (!room) return { status: "not_found" };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };

  const member = room.members.find((m) => m.id === memberId);
  if (!member) return { status: "forbidden" };

  member.lastSeenAt = Date.now();

  if (payload.message) {
    const text = payload.message.trim().slice(0, 400);
    if (text) {
      room.messages.push({
        id: crypto.randomBytes(6).toString("hex"),
        senderId: member.id,
        senderName: member.name,
        text,
        createdAt: Date.now(),
      });
      if (room.messages.length > 80) {
        room.messages = room.messages.slice(-80);
      }
    }
  }

  if (payload.activeActivity) {
    room.activeActivity = payload.activeActivity.slice(0, 40);
  }

  return { status: "ok", room };
}

export function pushSignal(
  code: string,
  token: string,
  senderId: string,
  kind: SignalMessage["kind"],
  payload: unknown
): { status: "ok" } | { status: "not_found" | "forbidden" } {
  const room = getRoom(code);
  if (!room) return { status: "not_found" };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };
  const sender = room.members.find((m) => m.id === senderId);
  if (!sender) return { status: "forbidden" };
  sender.lastSeenAt = Date.now();

  if (!room.signals) room.signals = [];
  const targetMember = room.members.find((m) => m.id !== senderId);
  room.signals.push({
    id: crypto.randomBytes(6).toString("hex"),
    senderId,
    targetId: targetMember ? targetMember.id : "other",
    kind,
    payload,
    createdAt: Date.now(),
  });

  // Trim old signals (> 60s or > 120 items)
  const cutoff = Date.now() - 60_000;
  room.signals = room.signals.filter((s) => s.createdAt > cutoff).slice(-120);
  return { status: "ok" };
}

export function pullSignals(
  code: string,
  token: string,
  memberId: string
): { status: "ok"; signals: SignalMessage[] } | { status: "not_found" | "forbidden" } {
  const room = getRoom(code);
  if (!room) return { status: "not_found" };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };
  const member = room.members.find((m) => m.id === memberId);
  if (!member) return { status: "forbidden" };
  member.lastSeenAt = Date.now();

  if (!room.signals) room.signals = [];
  const incoming: SignalMessage[] = [];
  const remaining: SignalMessage[] = [];

  for (const sig of room.signals) {
    if (sig.senderId !== memberId && (sig.targetId === memberId || sig.targetId === "other")) {
      incoming.push(sig);
    } else {
      remaining.push(sig);
    }
  }

  room.signals = remaining;
  return { status: "ok", signals: incoming };
}

export function endRoom(
  code: string,
  token: string,
  memberId: string
):
  | { status: "ended"; room: RoomRecord }
  | { status: "not_found" | "forbidden" } {
  const room = getRoom(code);
  if (!room) return { status: "not_found" };
  // Idempotent: if already ended, allow returning ended state to members
  if (room.ended) return { status: "ended", room };
  if (!verifyToken(room.inviteToken, token)) return { status: "forbidden" };
  // Strictly only the room creator (slot 0) can permanently end the room
  const owner = room.members[0];
  if (!owner || owner.id !== memberId) return { status: "forbidden" };

  room.ended = true;
  room.endedAt = Date.now();
  room.signals = [];
  room.activeActivity = "lobby";
  // Invalidate existing invite token so stale links cannot reopen the room
  room.inviteToken = crypto.randomBytes(24).toString("base64url");
  return { status: "ended", room };
}

export function computePresence(member: RoomMember, now = Date.now()): PresenceStatus {
  if (member.explicitOffline) return "offline";
  const elapsed = now - member.lastSeenAt;
  if (elapsed <= 10_000) return "online";
  if (elapsed <= 28_000) return "reconnecting";
  return "offline";
}

export function touchMemberHeartbeat(
  code: string,
  token: string,
  memberId: string,
  offline = false
): RoomRecord | null {
  const room = getRoom(code);
  if (!room || room.ended) return null;
  if (!verifyToken(room.inviteToken, token)) return null;
  const member = room.members.find((m) => m.id === memberId);
  if (!member) return null;
  member.lastSeenAt = Date.now();
  member.explicitOffline = offline;
  return room;
}

export async function hydrateRoomFromDb(code: string): Promise<RoomRecord | null> {
  const upper = code.toUpperCase();
  const cached = getRoom(upper);
  if (cached) return cached;
  if (!isMongoConfigured()) return null;

  try {
    const col = await getRoomsCollection();
    if (!col) return null;
    const doc = await col.findOne({ code: upper });
    if (!doc) return null;
    if (doc.expiresAt <= Date.now()) {
      await col.deleteOne({ code: upper }).catch(() => {});
      return null;
    }
    const { _id, ...clean } = doc as RoomRecord & { _id?: unknown };
    void _id;
    rooms.set(upper, clean);
    return clean;
  } catch {
    return null;
  }
}

export async function persistRoomToDb(room: RoomRecord): Promise<void> {
  if (!isMongoConfigured()) return;
  try {
    const col = await getRoomsCollection();
    if (!col) return;
    await col.updateOne({ code: room.code }, { $set: room }, { upsert: true });
  } catch {
    // non-fatal fallback if DB temporarily unreachable
  }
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
