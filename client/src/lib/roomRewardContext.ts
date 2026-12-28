"use client";

import type { ActiveRoomSession } from "@/components/room/RoomSessionContext";

const SESSION_KEY = "nearli_active_room_v1";

export interface RoomRewardContext {
  roomCode: string;
  token: string;
  memberId: string;
}

export function getRoomRewardContext(
  session?: Pick<ActiveRoomSession, "code" | "inviteToken" | "memberId"> | null
): RoomRewardContext | null {
  if (session?.code && session?.inviteToken && session?.memberId) {
    return {
      roomCode: session.code,
      token: session.inviteToken,
      memberId: session.memberId,
    };
  }
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveRoomSession>;
    if (parsed?.code && parsed?.inviteToken && parsed?.memberId) {
      return {
        roomCode: parsed.code,
        token: parsed.inviteToken,
        memberId: parsed.memberId,
      };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function dispatchLoveMeterRefreshIfEligible(
  res: Pick<Response, "ok">,
  roomCtx: RoomRewardContext | null
): void {
  if (typeof window === "undefined" || !res.ok || !roomCtx) return;
  window.dispatchEvent(new CustomEvent("nearli:love-meter-refresh"));
}
