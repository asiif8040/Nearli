import fs from "fs";
import path from "path";
import { connectMongoose, disconnectMongoose } from "../db/mongoose.js";
import { Memory, MemoryFile } from "../models/memory.js";

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const backupArg = args.find((a) => a.startsWith("--backup="));
  const backupPath = backupArg
    ? path.resolve(backupArg.slice("--backup=".length))
    : path.resolve(process.cwd(), `legacy-memories-backup-${Date.now()}.json`);

  await connectMongoose();

  const legacyFilter = {
    ownerId: { $exists: false },
    legacyOwnershipState: { $exists: false },
  };

  const memories = await Memory.find(legacyFilter).lean();
  const files = await MemoryFile.find(legacyFilter).lean();

  console.log(
    JSON.stringify(
      {
        mode: apply ? "apply" : "dry-run",
        legacyMemoriesCount: memories.length,
        legacyFilesCount: files.length,
        memoriesWithUserId: memories.filter((m) => Boolean(m.userId)).length,
        memoriesClientOnly: memories.filter((m) => !m.userId && Boolean(m.clientId)).length,
        filesWithUserId: files.filter((f) => Boolean(f.userId)).length,
        filesClientOnly: files.filter((f) => !f.userId && Boolean(f.clientId)).length,
      },
      null,
      2
    )
  );

  if (!apply) {
    console.log("Dry run complete. Re-run with --apply to isolate/migrate legacy records.");
    await disconnectMongoose();
    return;
  }

  if (memories.length > 0 || files.length > 0) {
    fs.writeFileSync(
      backupPath,
      JSON.stringify({ exportedAt: new Date().toISOString(), memories, files }, null, 2),
      "utf8"
    );
    console.log(`Backup written to: ${backupPath}`);
  }

  let migratedCount = 0;
  let isolatedCount = 0;

  for (const m of memories) {
    if (m.userId) {
      await Memory.updateOne(
        { _id: m._id, ownerId: { $exists: false } },
        { $set: { ownerId: m.userId, legacyOwnershipState: "migrated" } }
      );
      migratedCount += 1;
    } else {
      await Memory.updateOne(
        { _id: m._id, ownerId: { $exists: false } },
        {
          $set: {
            legacyClientId: m.clientId || "unknown",
            legacyOwnershipState: "unclaimed_legacy",
          },
        }
      );
      isolatedCount += 1;
    }
  }

  for (const f of files) {
    if (f.userId) {
      await MemoryFile.updateOne(
        { _id: f._id, ownerId: { $exists: false } },
        { $set: { ownerId: f.userId, legacyOwnershipState: "migrated" } }
      );
      migratedCount += 1;
    } else {
      await MemoryFile.updateOne(
        { _id: f._id, ownerId: { $exists: false } },
        {
          $set: {
            legacyClientId: f.clientId || "unknown",
            legacyOwnershipState: "unclaimed_legacy",
          },
        }
      );
      isolatedCount += 1;
    }
  }

  console.log(JSON.stringify({ ok: true, migratedCount, isolatedCount }, null, 2));
  await disconnectMongoose();
}

main().catch((err) => {
  console.error("Legacy migration failed:", err);
  process.exit(1);
});
