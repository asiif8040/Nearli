import { NextResponse } from "next/server";
import { endRoom, hydrateRoomFromDb, persistRoomToDb } from "@/lib/roomStore";

const ENDED_MESSAGE =
  "This little world has come to an end for now. But you can always create another one together. ❤️";

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";

  await hydrateRoomFromDb(code);
  const result = endRoom(code, token, memberId);

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Room not found or expired." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json(
      { error: "Only the room creator can permanently end this room." },
      { status: 403 }
    );
  }

  if (result.status === "ended") {
    await persistRoomToDb(result.room);
  }
  return NextResponse.json({ ended: true, message: ENDED_MESSAGE });
}
