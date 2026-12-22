"use client";

import { io, type Socket } from "socket.io-client";
import { API_BASE_URL } from "./apiClient";

let activeSocket: Socket | null = null;
let activeKey = "";

export function getRoomSocket(params: {
  roomCode: string;
  token: string;
  memberId?: string;
}): Socket {
  const code = params.roomCode.toUpperCase();
  const key = `${code}:${params.token}:${params.memberId || ""}`;

  if (activeSocket && activeKey === key) {
    if (!activeSocket.connected) {
      activeSocket.connect();
    }
    return activeSocket;
  }

  if (activeSocket) {
    activeSocket.disconnect();
    activeSocket = null;
  }

  activeKey = key;
  activeSocket = io(API_BASE_URL, {
    withCredentials: true,
    transports: ["websocket", "polling"],
    reconnection: true,
    reconnectionAttempts: 15,
    reconnectionDelay: 1000,
    auth: {
      roomCode: code,
      token: params.token,
      memberId: params.memberId || undefined,
    },
  });

  activeSocket.on("connect", () => {
    activeSocket?.emit("room:join", {
      code,
      token: params.token,
      memberId: params.memberId || undefined,
    });
  });

  return activeSocket;
}

export function disconnectRoomSocket(): void {
  if (activeSocket) {
    activeSocket.disconnect();
    activeSocket = null;
    activeKey = "";
  }
}
