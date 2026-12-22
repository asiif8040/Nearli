import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { env } from "../config/env.js";
import { Session, User } from "../models/auth.js";
import { SESSION_COOKIE_NAME } from "../middleware/auth.js";
import { hashToken } from "../utils/crypto.js";
import {
  hydrateRoomFromDb,
  persistRoomToDb,
  sanitizeRoom,
  touchMemberHeartbeat,
  verifyToken,
} from "../services/roomRecordStore.js";

function parseCookies(header: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const part of header.split(";")) {
    const eq = part.indexOf("=");
    if (eq > 0) {
      out[part.slice(0, eq).trim()] = decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return out;
}

let ioInstance: Server | null = null;

export function getIO(): Server | null {
  return ioInstance;
}

export function initSocketServer(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: [env.APP_URL, "http://localhost:3000", "http://localhost:3001"],
      credentials: true,
    },
  });

  // Authenticate via EITHER HttpOnly session cookie OR private room (roomCode + inviteToken + memberId)
  io.use(async (socket, next) => {
    try {
      const auth = (socket.handshake.auth || {}) as {
        roomCode?: string;
        token?: string;
        memberId?: string;
      };

      if (auth.roomCode && auth.token) {
        const room = await hydrateRoomFromDb(auth.roomCode);
        if (!room || room.ended || !verifyToken(room.inviteToken, auth.token)) {
          return next(new Error("Invalid room credentials"));
        }
        if (auth.memberId) {
          const member = room.members.find((m) => m.id === auth.memberId);
          if (!member) {
            return next(new Error("Not a member of this room"));
          }
          socket.data.memberId = member.id;
          socket.data.userName = member.name;
        }
        socket.data.roomCode = room.code;
        socket.data.inviteToken = auth.token;
        return next();
      }

      const rawCookies = socket.handshake.headers.cookie || "";
      const parsed = parseCookies(rawCookies);
      const rawToken = parsed[SESSION_COOKIE_NAME];
      if (!rawToken) return next(new Error("Unauthorized"));

      const session = await Session.findOne({
        tokenHash: hashToken(rawToken),
        revokedAt: { $exists: false },
        expiresAt: { $gt: new Date() },
      });
      if (!session) return next(new Error("Session expired"));

      const user = await User.findById(session.userId);
      if (!user) return next(new Error("User not found"));

      socket.data.userId = String(user._id);
      socket.data.userName = user.name;
      next();
    } catch {
      next(new Error("Authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    const initialCode = socket.data.roomCode as string | undefined;
    const initialToken = socket.data.inviteToken as string | undefined;
    const initialMemberId = socket.data.memberId as string | undefined;

    if (initialCode) {
      void socket.join(`room:${initialCode}`);
    }

    socket.on(
      "room:join",
      async (payload: { code: string; token?: string; memberId?: string }) => {
        const cleanCode = String(payload?.code || "").toUpperCase();
        const token = String(payload?.token || initialToken || "");
        const memberId = String(payload?.memberId || initialMemberId || "");
        const room = await hydrateRoomFromDb(cleanCode);
        if (!room || room.ended || !verifyToken(room.inviteToken, token)) {
          socket.emit("room:error", { error: "Room not found or ended." });
          return;
        }
        await socket.join(`room:${cleanCode}`);
        socket.data.roomCode = cleanCode;
        socket.data.inviteToken = token;
        if (memberId) {
          socket.data.memberId = memberId;
          const updated = touchMemberHeartbeat(cleanCode, token, memberId, false);
          if (updated) {
            await persistRoomToDb(updated);
            io.to(`room:${cleanCode}`).emit("room:updated", { room: sanitizeRoom(updated) });
          }
        }
      }
    );

    socket.on(
      "webrtc:signal",
      (payload: { code?: string; kind: string; payload: unknown }) => {
        const cleanCode = String(payload?.code || socket.data.roomCode || "").toUpperCase();
        const senderId = String(socket.data.memberId || socket.data.userId || "");
        if (!cleanCode || !senderId) return;
        socket.to(`room:${cleanCode}`).emit("webrtc:signal", {
          senderId,
          kind: payload.kind,
          payload: payload.payload ?? null,
        });
      }
    );

    socket.on("disconnect", async () => {
      const cleanCode = socket.data.roomCode as string | undefined;
      const token = socket.data.inviteToken as string | undefined;
      const memberId = socket.data.memberId as string | undefined;
      if (!cleanCode || !token || !memberId) return;

      // Broadcast reconnecting / offline after grace window
      setTimeout(async () => {
        const room = await hydrateRoomFromDb(cleanCode);
        if (!room || room.ended) return;
        io.to(`room:${cleanCode}`).emit("room:updated", { room: sanitizeRoom(room) });
      }, 11_000);
    });

    if (initialCode && initialMemberId && initialToken) {
      void (async () => {
        const updated = touchMemberHeartbeat(initialCode, initialToken, initialMemberId, false);
        if (updated) {
          await persistRoomToDb(updated);
          io.to(`room:${initialCode}`).emit("room:updated", { room: sanitizeRoom(updated) });
        }
      })();
    }
  });

  ioInstance = io;
  return io;
}
