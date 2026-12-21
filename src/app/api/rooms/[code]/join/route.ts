import { NextResponse } from "next/server";
import { hydrateRoomFromDb, joinRoom, persistRoomToDb, sanitizeRoom } from "@/lib/roomStore";

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  const displayName = typeof body.displayName === "string" ? body.displayName : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : undefined;

  await hydrateRoomFromDb(code);
  const result = joinRoom(code, token, displayName, memberId);

  if (result.status === "not_found") {
    return NextResponse.json(
      { error: "This room has expired or does not exist." },
      { status: 404 }
    );
  }
  if (result.status === "forbidden") {
    return NextResponse.json(
      { error: "A valid invitation link is required to enter this room." },
      { status: 403 }
    );
  }
  if (result.status === "full") {
    return NextResponse.json(
      { error: "This room is full. NEARLI rooms are strictly limited to two people." },
      { status: 403 }
    );
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "Unable to join room." }, { status: 400 });
  }

  await persistRoomToDb(result.room);
  return NextResponse.json({
    room: sanitizeRoom(result.room),
    memberId: result.memberId,
  });
}
