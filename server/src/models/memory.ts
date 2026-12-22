import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IMemory extends Document {
  userId?: mongoose.Types.ObjectId;
  clientId?: string;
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
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    clientId: { type: String, trim: true, maxlength: 80, index: true },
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
  userId?: mongoose.Types.ObjectId;
  clientId?: string;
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
    userId: { type: Schema.Types.ObjectId, ref: "User", index: true },
    clientId: { type: String, trim: true, maxlength: 80, index: true },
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
