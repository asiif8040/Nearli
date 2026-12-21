import mongoose from "mongoose";
import { env } from "../config/env.js";

let isConnected = false;

export async function connectMongoose(): Promise<typeof mongoose> {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose;
  }

  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGODB_URI, {
    dbName: env.MONGODB_DB,
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 6000,
  });

  isConnected = true;
  return mongoose;
}

export async function disconnectMongoose(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    isConnected = false;
  }
}
