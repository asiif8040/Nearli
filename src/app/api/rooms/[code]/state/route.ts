import { NextResponse } from "next/server";
import { hydrateRoomFromDb, persistRoomToDb, updateRoomState, sanitizeRoom } from "@/lib/roomStore";

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const existing = await hydrateRoomFromDb(code);
  if (existing?.ended) {
    return NextResponse.json(
      {
        ended: true,
        error:
          "This little world has come to an end for now. But you can always create another one together. ❤️",
      },
      { status: 410 }
    );
  }
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const message = typeof body.message === "string" ? body.message : undefined;
  const activeActivity =
    typeof body.activeActivity === "string" ? body.activeActivity : undefined;

  const result = updateRoomState(code, token, memberId, { message, activeActivity });

  if (result.status === "not_found") {
    return NextResponse.json({ error: "Room not found or expired." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json({ error: "Not authorized for this room." }, { status: 403 });
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "Unable to update room." }, { status: 400 });
  }

  await persistRoomToDb(result.room);
  return NextResponse.json({ room: sanitizeRoom(result.room) });
}
