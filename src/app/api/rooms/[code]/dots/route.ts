import { NextResponse } from "next/server";
import { getRoom, verifyToken } from "@/lib/roomStore";
import {
  applyDotsClaimEdge,
  applyDotsColor,
  applyDotsRematch,
  applyDotsSize,
  applyDotsStart,
  createInitialDotsState,
  type DotsSize,
} from "@/lib/dotsAndBoxesEngine";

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

  if (!room.dotsState) {
    room.dotsState = createInitialDotsState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2",
      6
    );
  } else {
    room.dotsState.players[0].name = room.members[0]?.name || "Player 1";
    room.dotsState.players[1].name = room.members[1]?.name || "Player 2";
  }

  return NextResponse.json({
    dotsState: room.dotsState,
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
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  return NextResponse.json({
    dotsState: room.dotsState,
    memberCount: room.members.length,
  });
}
