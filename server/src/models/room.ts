import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IRoom extends Document {
  code: string;
  mode: "couple" | "friends";
  status: "waiting" | "active" | "ended";
  ownerId: mongoose.Types.ObjectId;
  memberCount: number;
  maxMembers: number;
  activeActivity: string;
  endedAt?: Date;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RoomSchema = new Schema<IRoom>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    mode: { type: String, enum: ["couple", "friends"], default: "couple" },
    status: { type: String, enum: ["waiting", "active", "ended"], default: "waiting", index: true },
    ownerId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    memberCount: { type: Number, default: 1, min: 0, max: 2 },
    maxMembers: { type: Number, default: 2 },
    activeActivity: { type: String, default: "lobby" },
    endedAt: { type: Date },
    expiresAt: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

export const Room: Model<IRoom> =
  mongoose.models.Room || mongoose.model<IRoom>("Room", RoomSchema);

export interface IRoomMember extends Document {
  roomId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  role: "owner" | "partner";
  displayName: string;
  city?: string;
  presence: "online" | "reconnecting" | "offline";
  lastSeenAt: Date;
  leftAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const RoomMemberSchema = new Schema<IRoomMember>(
  {
    roomId: { type: Schema.Types.ObjectId, ref: "Room", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    role: { type: String, enum: ["owner", "partner"], required: true },
    displayName: { type: String, required: true, trim: true, maxlength: 32 },
    city: { type: String, trim: true, maxlength: 32 },
    presence: { type: String, enum: ["online", "reconnecting", "offline"], default: "online" },
    lastSeenAt: { type: Date, default: () => new Date() },
    leftAt: { type: Date },
  },
  { timestamps: true }
);
RoomMemberSchema.index({ roomId: 1, userId: 1 }, { unique: true });

export const RoomMember: Model<IRoomMember> =
  mongoose.models.RoomMember || mongoose.model<IRoomMember>("RoomMember", RoomMemberSchema);

export interface IRoomInvitation extends Document {
  roomId: mongoose.Types.ObjectId;
  tokenHash: string;
  createdBy: mongoose.Types.ObjectId;
  revokedAt?: Date;
  expiresAt: Date;
  createdAt: Date;
}

const RoomInvitationSchema = new Schema<IRoomInvitation>(
  {
    roomId: { type: Schema.Types.ObjectId, ref: "Room", required: true, index: true },
    tokenHash: { type: String, required: true, unique: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    revokedAt: { type: Date },
    expiresAt: { type: Date, required: true, index: { expireAfterSeconds: 0 } },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const RoomInvitation: Model<IRoomInvitation> =
  mongoose.models.RoomInvitation ||
  mongoose.model<IRoomInvitation>("RoomInvitation", RoomInvitationSchema);

export interface IRoomEvent extends Document {
  roomId: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  type: string;
  payload: Record<string, unknown>;
  createdAt: Date;
}

const RoomEventSchema = new Schema<IRoomEvent>(
  {
    roomId: { type: Schema.Types.ObjectId, ref: "Room", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    type: { type: String, required: true },
    payload: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const RoomEvent: Model<IRoomEvent> =
  mongoose.models.RoomEvent || mongoose.model<IRoomEvent>("RoomEvent", RoomEventSchema);

export interface IActivitySession extends Document {
  roomId: mongoose.Types.ObjectId;
  activityType: string;
  status: "active" | "completed" | "ended";
  startedBy: mongoose.Types.ObjectId;
  state: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const ActivitySessionSchema = new Schema<IActivitySession>(
  {
    roomId: { type: Schema.Types.ObjectId, ref: "Room", required: true, index: true },
    activityType: { type: String, required: true },
    status: { type: String, enum: ["active", "completed", "ended"], default: "active" },
    startedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    state: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const ActivitySession: Model<IActivitySession> =
  mongoose.models.ActivitySession ||
  mongoose.model<IActivitySession>("ActivitySession", ActivitySessionSchema);

export interface IGameState extends Document {
  roomId: mongoose.Types.ObjectId;
  gameSlug: string;
  state: Record<string, unknown>;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const GameStateSchema = new Schema<IGameState>(
  {
    roomId: { type: Schema.Types.ObjectId, ref: "Room", required: true, index: true },
    gameSlug: { type: String, required: true },
    state: { type: Schema.Types.Mixed, default: {} },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);
GameStateSchema.index({ roomId: 1, gameSlug: 1 }, { unique: true });

export const GameState: Model<IGameState> =
  mongoose.models.GameState || mongoose.model<IGameState>("GameState", GameStateSchema);
