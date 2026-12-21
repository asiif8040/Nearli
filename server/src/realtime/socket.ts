import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { env } from "../config/env.js";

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
import { Session, User } from "../models/auth.js";
import { GameState, Room, RoomMember } from "../models/room.js";
import { SESSION_COOKIE_NAME } from "../middleware/auth.js";
import { hashToken } from "../utils/crypto.js";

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

  // Authenticate every Socket.IO handshake via HttpOnly session cookie
  io.use(async (socket, next) => {
    try {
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
    const userId = socket.data.userId as string;

    socket.on("room:join", async (code: string) => {
      const cleanCode = String(code || "").toUpperCase();
      const room = await Room.findOne({ code: cleanCode, status: { $ne: "ended" } });
      if (!room) {
        socket.emit("room:error", { error: "Room not found or ended." });
        return;
      }
      const member = await RoomMember.findOne({ roomId: room._id, userId });
      if (!member) {
        socket.emit("room:error", { error: "Not a member of this room." });
        return;
      }

      member.presence = "online";
      member.lastSeenAt = new Date();
      await member.save();

      socket.data.roomCode = cleanCode;
      socket.data.roomId = String(room._id);
      await socket.join(`room:${cleanCode}`);

      const members = await RoomMember.find({ roomId: room._id });
      io.to(`room:${cleanCode}`).emit("room:presence", { members });
    });

    socket.on("room:activity", async (payload: { code: string; activeActivity: string }) => {
      const cleanCode = String(payload?.code || "").toUpperCase();
      if (socket.data.roomCode !== cleanCode) return;
      const room = await Room.findOne({ code: cleanCode, status: { $ne: "ended" } });
      if (!room) return;
      room.activeActivity = String(payload.activeActivity || "lobby").slice(0, 48);
      await room.save();
      io.to(`room:${cleanCode}`).emit("room:activity", { activeActivity: room.activeActivity });
    });

    socket.on(
      "game:sync",
      async (payload: { code: string; gameSlug: string; state: Record<string, unknown> }) => {
        const cleanCode = String(payload?.code || "").toUpperCase();
        if (socket.data.roomCode !== cleanCode || !socket.data.roomId) return;
        const saved = await GameState.findOneAndUpdate(
          { roomId: socket.data.roomId, gameSlug: payload.gameSlug },
          { $set: { state: payload.state, updatedBy: userId } },
          { upsert: true, new: true }
        );
        socket.to(`room:${cleanCode}`).emit("game:synced", {
          gameSlug: payload.gameSlug,
          state: saved.state,
        });
      }
    );

    socket.on(
      "webrtc:signal",
      (payload: { code: string; kind: string; data: unknown }) => {
        const cleanCode = String(payload?.code || "").toUpperCase();
        if (socket.data.roomCode !== cleanCode) return;
        socket.to(`room:${cleanCode}`).emit("webrtc:signal", {
          senderId: userId,
          kind: payload.kind,
          data: payload.data,
        });
      }
    );

    socket.on("disconnect", async () => {
      const roomId = socket.data.roomId as string | undefined;
      const cleanCode = socket.data.roomCode as string | undefined;
      if (!roomId || !cleanCode) return;

      await RoomMember.updateOne(
        { roomId, userId },
        { $set: { presence: "reconnecting", lastSeenAt: new Date() } }
      );
      const members = await RoomMember.find({ roomId });
      io.to(`room:${cleanCode}`).emit("room:presence", { members });

      // Transition to offline after grace window if not reconnected
      setTimeout(async () => {
        const m = await RoomMember.findOne({ roomId, userId });
        if (m && m.presence === "reconnecting" && Date.now() - m.lastSeenAt.getTime() > 14_000) {
          m.presence = "offline";
          await m.save();
          const latest = await RoomMember.find({ roomId });
          io.to(`room:${cleanCode}`).emit("room:presence", { members: latest });
        }
      }, 15_000);
    });
  });

  ioInstance = io;
  return io;
}
