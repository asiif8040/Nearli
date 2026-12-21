import { NextResponse } from "next/server";
import { createRoom, persistRoomToDb, sanitizeRoom } from "@/lib/roomStore";
import type { ExperienceMode } from "@/data/catalog";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const mode: ExperienceMode = body.mode === "friends" ? "friends" : "couple";
    const displayName = typeof body.displayName === "string" ? body.displayName : "";
    const city = typeof body.city === "string" ? body.city : undefined;

    const { room, memberId } = createRoom(mode, displayName, city);
    await persistRoomToDb(room);

    return NextResponse.json(
      {
        room: sanitizeRoom(room),
        inviteToken: room.inviteToken,
        memberId,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to create private room right now." },
      { status: 500 }
    );
  }
}
