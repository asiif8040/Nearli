import mongoose from "mongoose";
import { connectMongoose, disconnectMongoose } from "../db/mongoose.js";
import {
  ACTIVE_ROOM_TTL_MS,
  ENDED_ROOM_RETENTION_MS,
  type RoomRecord,
} from "../services/roomRecordStore.js";

async function main() {
  const apply = process.argv.includes("--apply");
  await connectMongoose();

  const col = mongoose.connection.db!.collection<RoomRecord>("rooms");
  const allRooms = await col
    .find({}, { projection: { code: 1, ended: 1, endedAt: 1, expiresAt: 1, ttlExpireAt: 1 } })
    .toArray();
  const indexes = await col.indexes();

  const missingTtlField = allRooms.filter((r) => !(r.ttlExpireAt instanceof Date));
  const hasTtlIndex = indexes.some(
    (idx) => idx.key?.ttlExpireAt === 1 && idx.expireAfterSeconds === 0
  );
  const hasUniqueCodeIndex = indexes.some((idx) => idx.key?.code === 1 && idx.unique === true);

  console.log(
    JSON.stringify(
      {
        mode: apply ? "apply" : "dry-run",
        totalRooms: allRooms.length,
        missingTtlFieldCount: missingTtlField.length,
        endedRoomsCount: allRooms.filter((r) => Boolean(r.ended)).length,
        hasTtlIndex,
        hasUniqueCodeIndex,
      },
      null,
      2
    )
  );

  if (!apply) {
    console.log("Dry run complete. Re-run with --apply after reviewing counts to backfill ttlExpireAt and create TTL index.");
    await disconnectMongoose();
    return;
  }

  let updatedCount = 0;
  const now = Date.now();
  for (const r of missingTtlField) {
    const targetMs = r.ended
      ? (r.endedAt || now) + ENDED_ROOM_RETENTION_MS
      : typeof r.expiresAt === "number" && r.expiresAt > now
        ? r.expiresAt
        : now + ACTIVE_ROOM_TTL_MS;

    await col.updateOne(
      { code: r.code, ttlExpireAt: { $exists: false } },
      { $set: { ttlExpireAt: new Date(targetMs) } }
    );
    updatedCount += 1;
  }

  if (!hasUniqueCodeIndex) {
    await col.createIndex({ code: 1 }, { unique: true });
  }
  if (!hasTtlIndex) {
    await col.createIndex({ ttlExpireAt: 1 }, { expireAfterSeconds: 0 });
  }

  console.log(JSON.stringify({ ok: true, updatedCount, ttlIndexEnsured: true }, null, 2));
  await disconnectMongoose();
}

main().catch((err) => {
  console.error("Room TTL migration failed:", err);
  process.exit(1);
});
