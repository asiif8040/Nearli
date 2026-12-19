import { NextResponse } from "next/server";
import { getRoom, sanitizeRoom, verifyToken } from "@/lib/roomStore";

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";

  const room = getRoom(code);
  if (!room) {
    return NextResponse.json({ error: "Room not found or expired." }, { status: 404 });
  }
  if (!verifyToken(room.inviteToken, token)) {
    return NextResponse.json({ error: "Invalid invitation token." }, { status: 403 });
  }

  return NextResponse.json({ room: sanitizeRoom(room) });
}
