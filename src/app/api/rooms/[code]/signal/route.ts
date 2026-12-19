import { NextResponse } from "next/server";
import { pullSignals, pushSignal, type SignalMessage } from "@/lib/roomStore";

const ALLOWED_KINDS = new Set<SignalMessage["kind"]>([
  "offer",
  "answer",
  "candidate",
  "ready",
  "hangup",
  "camera-state",
]);

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  const memberId = searchParams.get("memberId") || "";

  const result = pullSignals(code, token, memberId);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json({ error: "Not authorized for signalling." }, { status: 403 });
  }
  if (result.status !== "ok") {
    return NextResponse.json({ error: "Unable to pull signals." }, { status: 400 });
  }

  return NextResponse.json({ signals: result.signals });
}

export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code } = await context.params;
  const body = await req.json().catch(() => ({}));
  const token = typeof body.token === "string" ? body.token : "";
  const senderId = typeof body.senderId === "string" ? body.senderId : "";
  const kind = body.kind as SignalMessage["kind"];

  if (!ALLOWED_KINDS.has(kind)) {
    return NextResponse.json({ error: "Invalid signal kind." }, { status: 400 });
  }

  const result = pushSignal(code, token, senderId, kind, body.payload ?? null);
  if (result.status === "not_found") {
    return NextResponse.json({ error: "Room not found." }, { status: 404 });
  }
  if (result.status === "forbidden") {
    return NextResponse.json({ error: "Not authorized for signalling." }, { status: 403 });
  }

  return NextResponse.json({ ok: true });
}
