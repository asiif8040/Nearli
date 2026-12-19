import crypto from "crypto";
import { NextResponse } from "next/server";
import { getRoom, verifyToken } from "@/lib/roomStore";
import {
  applyConfirmPlayer,
  applyMoveToken,
  applyRollDice,
  applySelectColor,
  createInitialLudoState,
  type LudoColor,
} from "@/lib/ludoEngine";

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

  if (!room.ludoState) {
    room.ludoState = createInitialLudoState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    room.ludoState.players[0].name = room.members[0]?.name || "Player 1";
    room.ludoState.players[1].name = room.members[1]?.name || "Player 2";
  }

  return NextResponse.json({
    ludoState: room.ludoState,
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
    // Server-authoritative cryptographically random die roll (1..6)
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
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  return NextResponse.json({
    ludoState: room.ludoState,
    memberCount: room.members.length,
  });
}
