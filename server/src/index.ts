import http from "http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import { env, getAllowedOrigins } from "./config/env.js";
import { connectMongoose, disconnectMongoose } from "./db/mongoose.js";
import { apiRateLimiter, requireTrustedOrigin, webrtcRateLimiter } from "./middleware/auth.js";
import { initSocketServer } from "./realtime/socket.js";
import authRouter from "./routes/auth.js";
import roomsRouter from "./routes/rooms.js";
import mediaRouter from "./routes/media.js";
import memoriesRouter from "./routes/memories.js";
import webrtcRouter from "./routes/webrtc.js";

const app = express();

const allowedOrigins = getAllowedOrigins();
const corsOptions: cors.CorsOptions = {
  origin(origin, callback) {
    if (!origin) {
      callback(null, true);
      return;
    }
    const normalized = origin.replace(/\/+$/, "");
    if (allowedOrigins.includes(normalized)) {
      callback(null, true);
      return;
    }
    callback(new Error(`Origin not allowed by CORS: ${origin}`));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Nearli-Client-Id"],
};

app.set("trust proxy", 1);
app.use(helmet());
app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use(apiRateLimiter);
app.use(requireTrustedOrigin);

app.get("/health", (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  if (!dbReady) {
    res.status(503).json({ ok: false, service: "nearli-server", db: "disconnected" });
    return;
  }
  res.json({ ok: true, service: "nearli-server", db: "mongodb" });
});

app.use("/api/auth", authRouter);
app.use("/api/rooms/:code/signal", webrtcRateLimiter);
app.use("/api/rooms/:code/heartbeat", webrtcRateLimiter);
app.use("/api/rooms", roomsRouter);
app.use("/api/media", mediaRouter);
app.use("/api/memories", memoriesRouter);
app.use("/api/webrtc", webrtcRateLimiter, webrtcRouter);

app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    void _next;
    if (err.message.startsWith("Origin not allowed by CORS")) {
      res.status(403).json({ error: "CORS origin not allowed." });
      return;
    }
    res.status(500).json({ error: "Internal server error." });
  }
);

const httpServer = http.createServer(app);
initSocketServer(httpServer);

async function start() {
  await connectMongoose();
  httpServer.listen(env.PORT, () => {
    console.log(`NEARLI Express + Socket.IO server listening on port ${env.PORT}`);
  });
}

if (env.NODE_ENV !== "test") {
  start().catch((err) => {
    console.error("Failed to start NEARLI server:", err);
    process.exit(1);
  });
}

export { app, httpServer };

process.on("SIGINT", async () => {
  await disconnectMongoose();
  process.exit(0);
});
