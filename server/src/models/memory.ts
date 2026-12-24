import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IMemory extends Document {
  ownerId?: mongoose.Types.ObjectId;
  /** @deprecated Preserved only for isolated legacy migration; never used for authorization. */
  userId?: mongoose.Types.ObjectId;
  /** @deprecated Preserved only for isolated legacy migration; never trusted from client headers. */
  clientId?: string;
  legacyClientId?: string;
  legacyOwnershipState?: "unclaimed_legacy" | "migrated";
  partnerUserId?: mongoose.Types.ObjectId;
  roomId?: mongoose.Types.ObjectId;
  type: "photo" | "scrapbook" | "artwork" | "coloring" | "letter" | "countdown";
  title: string;
  note?: string;
  tags: string[];
  meta?: Record<string, unknown>;
  files: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const MemorySchema = new Schema<IMemory>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    clientId: { type: String, trim: true, maxlength: 80, index: true },
    legacyClientId: { type: String, trim: true, maxlength: 80, index: true },
    legacyOwnershipState: {
      type: String,
      enum: ["unclaimed_legacy", "migrated"],
      index: true,
    },
    partnerUserId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    roomId: { type: Schema.Types.ObjectId, ref: "Room" },
    type: {
      type: String,
      enum: ["photo", "scrapbook", "artwork", "coloring", "letter", "countdown"],
      required: true,
    },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    note: { type: String, trim: true, maxlength: 4000 },
    tags: [{ type: String, trim: true }],
    meta: { type: Schema.Types.Mixed, default: {} },
    files: [{ type: Schema.Types.ObjectId, ref: "MemoryFile" }],
  },
  { timestamps: true }
);

export const Memory: Model<IMemory> =
  mongoose.models.Memory || mongoose.model<IMemory>("Memory", MemorySchema);

export interface IMemoryFile extends Document {
  ownerId?: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  clientId?: string;
  legacyClientId?: string;
  legacyOwnershipState?: "unclaimed_legacy" | "migrated";
  roomId?: mongoose.Types.ObjectId;
  memoryId?: mongoose.Types.ObjectId;
  publicId: string;
  secureUrl: string;
  thumbnailUrl?: string;
  resourceType: "image" | "video" | "raw";
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  folder: string;
  createdAt: Date;
  updatedAt: Date;
}

const MemoryFileSchema = new Schema<IMemoryFile>(
  {
    ownerId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    clientId: { type: String, trim: true, maxlength: 80, index: true },
    legacyClientId: { type: String, trim: true, maxlength: 80, index: true },
    legacyOwnershipState: {
      type: String,
      enum: ["unclaimed_legacy", "migrated"],
      index: true,
    },
    roomId: { type: Schema.Types.ObjectId, ref: "Room", index: true },
    memoryId: { type: Schema.Types.ObjectId, ref: "Memory", index: true },
    publicId: { type: String, required: true, unique: true },
    secureUrl: { type: String, required: true },
    thumbnailUrl: { type: String },
    resourceType: { type: String, enum: ["image", "video", "raw"], default: "image" },
    format: { type: String, required: true },
    bytes: { type: Number, required: true },
    width: { type: Number },
    height: { type: Number },
    folder: { type: String, required: true },
  },
  { timestamps: true }
);

export const MemoryFile: Model<IMemoryFile> =
  mongoose.models.MemoryFile || mongoose.model<IMemoryFile>("MemoryFile", MemoryFileSchema);
