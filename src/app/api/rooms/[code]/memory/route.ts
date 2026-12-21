import { NextResponse } from "next/server";
import { getRoom, verifyToken } from "@/lib/roomStore";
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
} from "@/lib/memoryEngine";

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";

  const room = getRoom(code);
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });
  if (!verifyToken(room.inviteToken, token)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (!room.memoryState) {
    room.memoryState = createInitialMemoryState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    room.memoryState.players[0].name = room.members[0]?.name || "Player 1";
    room.memoryState.players[1].name = room.members[1]?.name || "Player 2";
  }

  return NextResponse.json({
    memoryState: room.memoryState,
    memberCount: room.members.length,
  });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const action = body.action as string;

  const room = getRoom(code);
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });
  if (!verifyToken(room.inviteToken, token)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    return NextResponse.json({ error: "Not a member of this room." }, { status: 403 });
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
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  return NextResponse.json({
    memoryState: room.memoryState,
    memberCount: room.members.length,
  });
}
