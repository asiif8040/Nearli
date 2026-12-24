import { MongoMemoryServer } from "mongodb-memory-server";

async function main() {
  const mongod = await MongoMemoryServer.create();
  process.env.NODE_ENV = "test";
  process.env.PORT = "4005";
  process.env.MONGODB_URI = mongod.getUri();
  process.env.APP_URL = "http://127.0.0.1:3005";
  process.env.API_URL = "http://127.0.0.1:4005";
  process.env.SESSION_SECRET = "nearli-e2e-test-session-secret-1234";

  const { connectMongoose, disconnectMongoose } = await import("../../src/db/mongoose.js");
  await connectMongoose();

  const { httpServer } = await import("../../src/index.js");
  await new Promise<void>((resolve) => {
    httpServer.listen(4005, "127.0.0.1", () => {
      console.log("NEARLI E2E test backend listening on 127.0.0.1:4005");
      resolve();
    });
  });

  const shutdown = async () => {
    httpServer.close();
    await disconnectMongoose();
    await mongod.stop();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error("Failed to start E2E test backend:", err);
  process.exit(1);
});
