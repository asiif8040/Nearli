import http from "http";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { env } from "./config/env.js";
import { connectMongoose, disconnectMongoose } from "./db/mongoose.js";
import { apiRateLimiter, requireTrustedOrigin } from "./middleware/auth.js";
import { initSocketServer } from "./realtime/socket.js";
import authRouter from "./routes/auth.js";
import roomsRouter from "./routes/rooms.js";
import mediaRouter from "./routes/media.js";
import memoriesRouter from "./routes/memories.js";
import webrtcRouter from "./routes/webrtc.js";

const app = express();

app.set("trust proxy", 1);
app.use(helmet());
app.use(
  cors({
    origin: [env.APP_URL, "http://localhost:3000", "http://localhost:3001"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization", "X-Nearli-Client-Id"],
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "2mb" }));
app.use(apiRateLimiter);
app.use(requireTrustedOrigin);

app.get("/health", (_req, res) => {
  res.json({ ok: true, service: "nearli-server", db: "mongodb" });
});

app.use("/api/auth", authRouter);
app.use("/api/rooms", roomsRouter);
app.use("/api/media", mediaRouter);
app.use("/api/memories", memoriesRouter);
app.use("/api/webrtc", webrtcRouter);

const httpServer = http.createServer(app);
initSocketServer(httpServer);

async function start() {
  await connectMongoose();
  httpServer.listen(env.PORT, () => {
    console.log(`NEARLI Express + Socket.IO server listening on port ${env.PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start NEARLI server:", err);
  process.exit(1);
});

process.on("SIGINT", async () => {
  await disconnectMongoose();
  process.exit(0);
});
