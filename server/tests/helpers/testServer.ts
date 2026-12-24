import type { Express } from "express";
import type http from "http";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

export interface TestServerContext {
  app: Express;
  httpServer: http.Server;
  baseUrl: string;
  mongod: MongoMemoryServer;
  clearDatabase: () => Promise<void>;
  teardown: () => Promise<void>;
}

export async function startIsolatedTestServer(): Promise<TestServerContext> {
  const mongod = await MongoMemoryServer.create();
  process.env.NODE_ENV = "test";
  process.env.MONGODB_URI = mongod.getUri();
  process.env.APP_URL = "http://localhost:3001";
  process.env.SESSION_SECRET = "nearli-isolated-test-session-secret-1234";
  process.env.CLOUDINARY_CLOUD_NAME = "test-cloud";
  process.env.CLOUDINARY_API_KEY = "test-api-key";
  process.env.CLOUDINARY_API_SECRET = "test-api-secret";

  const { connectMongoose, disconnectMongoose } = await import("../../src/db/mongoose.js");
  await connectMongoose();

  const { app, httpServer } = await import("../../src/index.js");

  await new Promise<void>((resolve) => {
    if (httpServer.listening) {
      resolve();
      return;
    }
    httpServer.listen(0, "127.0.0.1", () => resolve());
  });

  const addr = httpServer.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    app,
    httpServer,
    baseUrl,
    mongod,
    async clearDatabase() {
      const db = mongoose.connection.db;
      if (!db) return;
      const cols = await db.collections();
      await Promise.all(cols.map((c) => c.deleteMany({})));
    },
    async teardown() {
      await new Promise<void>((resolve) => httpServer.close(() => resolve()));
      await disconnectMongoose();
      await mongod.stop();
    },
  };
}
