import { MongoClient, type Collection, type Db } from "mongodb";
import type { RoomRecord } from "./roomStore";

const globalForMongo = globalThis as unknown as {
  __nearliMongoClient?: Promise<MongoClient>;
  __nearliMongoIndexReady?: boolean;
};

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export async function getMongoDb(): Promise<Db | null> {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return null;

  if (!globalForMongo.__nearliMongoClient) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalForMongo.__nearliMongoClient = client.connect();
  }

  const connected = await globalForMongo.__nearliMongoClient;
  const dbName = process.env.MONGODB_DB?.trim() || "nearli";
  return connected.db(dbName);
}

export async function getRoomsCollection(): Promise<Collection<RoomRecord> | null> {
  const db = await getMongoDb();
  if (!db) return null;

  const col = db.collection<RoomRecord>("rooms");
  if (!globalForMongo.__nearliMongoIndexReady) {
    globalForMongo.__nearliMongoIndexReady = true;
    // Unique index on room code for fast lookups
    col.createIndex({ code: 1 }, { unique: true }).catch(() => {});
  }
  return col;
}
