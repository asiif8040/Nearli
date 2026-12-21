import { NextResponse } from "next/server";
import { getRoom, sanitizeRoom, touchMemberHeartbeat, verifyToken } from "@/lib/roomStore";

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const memberId = searchParams.get("memberId") || "";

  const room = getRoom(code);
  if (!room) {
    return NextResponse.json({ error: "Room not found or expired." }, { status: 404 });
  }
  if (room.ended) {
    return NextResponse.json(
      {
        ended: true,
        error:
          "This little world has come to an end for now. But you can always create another one together. ❤️",
      },
      { status: 410 }
    );
  }
  if (!verifyToken(room.inviteToken, token)) {
    return NextResponse.json({ error: "Invalid invitation token." }, { status: 403 });
  }

  if (memberId) {
    touchMemberHeartbeat(code, token, memberId, false);
  }

  return NextResponse.json({ room: sanitizeRoom(room) });
}
