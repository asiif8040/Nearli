import { NextResponse } from "next/server";
import { getRoom, verifyToken } from "@/lib/roomStore";
import {
  applyTTTChangeMode,
  applyTTTMove,
  applyTTTNextRound,
  applyTTTResetMatch,
  createInitialTTTState,
  type TTTMode,
} from "@/lib/ticTacToeEngine";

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

  if (!room.ticTacToeState) {
    room.ticTacToeState = createInitialTTTState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    room.ticTacToeState.players[0].name = room.members[0]?.name || "Player 1";
    room.ticTacToeState.players[1].name = room.members[1]?.name || "Player 2";
  }

  return NextResponse.json({
    tttState: room.ticTacToeState,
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
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  return NextResponse.json({
    tttState: room.ticTacToeState,
    memberCount: room.members.length,
  });
}
