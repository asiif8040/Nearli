import { NextResponse } from "next/server";
import { hydrateRoomFromDb, persistRoomToDb, verifyToken } from "@/lib/roomStore";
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
} from "@/lib/twoCastlesEngine";

function isValidState(s: unknown): boolean {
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

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";

  const room = await hydrateRoomFromDb(code);
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });
  if (!verifyToken(room.inviteToken, token)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  if (!room.twoCastlesState || !isValidState(room.twoCastlesState)) {
    room.twoCastlesState = createInitialCastlesState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  } else {
    room.twoCastlesState.players[0].name = room.members[0]?.name || "Player 1";
    room.twoCastlesState.players[1].name = room.members[1]?.name || "Player 2";
  }

  await persistRoomToDb(room);
  return NextResponse.json({
    castlesState: room.twoCastlesState,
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

  const room = await hydrateRoomFromDb(code);
  if (!room) return NextResponse.json({ error: "Room not found." }, { status: 404 });
  if (!verifyToken(room.inviteToken, token)) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const slotIdx = room.members.findIndex((m) => m.id === memberId);
  if (slotIdx !== 0 && slotIdx !== 1) {
    return NextResponse.json({ error: "Not a member of this room." }, { status: 403 });
  }
  const slot = slotIdx as 0 | 1;

  if (!room.twoCastlesState || !isValidState(room.twoCastlesState)) {
    room.twoCastlesState = createInitialCastlesState(
      room.members[0]?.name || "Player 1",
      room.members[1]?.name || "Player 2"
    );
  }

  room.twoCastlesState.players[0].name = room.members[0]?.name || "Player 1";
  room.twoCastlesState.players[1].name = room.members[1]?.name || "Player 2";

  if (action === "attack") {
    const res = performAttackAction(room.twoCastlesState, slot, body.choice as AttackChoiceId);
    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    room.twoCastlesState = res.state;
  } else if (action === "defence") {
    const res = performDefenceAction(room.twoCastlesState, slot, body.choice as DefenceChoiceId);
    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    room.twoCastlesState = res.state;
  } else if (action === "repair") {
    const res = performRepairAction(room.twoCastlesState, slot, body.choice as RepairChoiceId);
    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    room.twoCastlesState = res.state;
  } else if (action === "upgrade") {
    const res = performUpgradeCastle(room.twoCastlesState, slot);
    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    room.twoCastlesState = res.state;
  } else if (action === "end-turn") {
    const res = performEndTurn(room.twoCastlesState, slot);
    if (res.error) return NextResponse.json({ error: res.error }, { status: 400 });
    room.twoCastlesState = res.state;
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
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  await persistRoomToDb(room);
  return NextResponse.json({
    castlesState: room.twoCastlesState,
    memberCount: room.members.length,
  });
}
