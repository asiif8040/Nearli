import { NextResponse } from "next/server";
import { hydrateRoomFromDb, persistRoomToDb, sanitizeRoom, touchMemberHeartbeat } from "@/lib/roomStore";

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  const memberId = typeof body.memberId === "string" ? body.memberId : "";
  const offline = Boolean(body.offline);

  await hydrateRoomFromDb(code);
  const room = touchMemberHeartbeat(code, token, memberId, offline);
  if (!room) {
    return NextResponse.json({ ok: false }, { status: 404 });
  }
  await persistRoomToDb(room);
  return NextResponse.json({ ok: true, room: sanitizeRoom(room) });
}
