import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface UnlockedBadge {
  id: string;
  title: string;
  description: string;
  unlockedAt: Date;
}

export interface ICoupleLoveMeter extends Document {
  coupleId: string;
  totalPoints: number;
  currentLevel: number;
  unlockedBadges: UnlockedBadge[];
  activePlaySecondsAccumulated: number;
  lastActivePlayAt?: Date;
  lastReturnBonusDay?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UnlockedBadgeSchema = new Schema<UnlockedBadge>(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    unlockedAt: { type: Date, default: () => new Date() },
  },
  { _id: false }
);

const CoupleLoveMeterSchema = new Schema<ICoupleLoveMeter>(
  {
    coupleId: { type: String, required: true, unique: true, index: true },
    totalPoints: { type: Number, default: 0, min: 0 },
    currentLevel: { type: Number, default: 1, min: 1 },
    unlockedBadges: { type: [UnlockedBadgeSchema], default: [] },
    activePlaySecondsAccumulated: { type: Number, default: 0, min: 0 },
    lastActivePlayAt: { type: Date },
    lastReturnBonusDay: { type: String },
  },
  { timestamps: true }
);

export const CoupleLoveMeter: Model<ICoupleLoveMeter> =
  mongoose.models.CoupleLoveMeter ||
  mongoose.model<ICoupleLoveMeter>("CoupleLoveMeter", CoupleLoveMeterSchema);

export interface ILoveMeterEvent extends Document {
  coupleId: string;
  roomCode?: string;
  actorMemberId?: string;
  actorUserId?: mongoose.Types.ObjectId;
  eventType: string;
  sourceActivity: string;
  label: string;
  pointsAwarded: number;
  idempotencyKey: string;
  dayKey: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const LoveMeterEventSchema = new Schema<ILoveMeterEvent>(
  {
    coupleId: { type: String, required: true, index: true },
    roomCode: { type: String, uppercase: true, trim: true },
    actorMemberId: { type: String, trim: true },
    actorUserId: { type: Schema.Types.ObjectId, ref: "User" },
    eventType: { type: String, required: true, index: true },
    sourceActivity: { type: String, required: true },
    label: { type: String, required: true, maxlength: 140 },
    pointsAwarded: { type: Number, required: true, min: 1 },
    idempotencyKey: { type: String, required: true, unique: true },
    dayKey: { type: String, required: true, index: true },
    metadata: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

LoveMeterEventSchema.index({ coupleId: 1, createdAt: -1 });
LoveMeterEventSchema.index({ coupleId: 1, eventType: 1, dayKey: 1 });

export const LoveMeterEvent: Model<ILoveMeterEvent> =
  mongoose.models.LoveMeterEvent ||
  mongoose.model<ILoveMeterEvent>("LoveMeterEvent", LoveMeterEventSchema);
