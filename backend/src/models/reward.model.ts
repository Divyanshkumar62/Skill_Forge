import mongoose, { Schema, Document } from "mongoose";

export type RewardKind = "cosmetic" | "perk";
export type RewardSlot = "theme" | "frame" | "title" | "backdrop" | "badgeTheme";
export type RewardTier = "common" | "rare" | "epic" | "legendary" | "mythic";

export interface RewardDocument extends Document {
  slug: string;
  name: string;
  description: string;
  kind: RewardKind;
  slot?: RewardSlot;
  tier: RewardTier;
  /** Price in Forge Coins (the spendable currency). */
  price: number;
  icon: string;
  effect?: string;
  perkType?: "streak-freeze" | "xp-boost";
  perkQuantity?: number;
  sortOrder: number;
  active: boolean;
  /** Legacy field kept so old data keeps working. */
  xpCost?: number;
  claimedBy: mongoose.Types.ObjectId[];
}

const rewardSchema = new Schema<RewardDocument>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    description: { type: String, required: true },
    kind: {
      type: String,
      enum: ["cosmetic", "perk"],
      required: true,
    },
    slot: {
      type: String,
      enum: ["theme", "frame", "title", "backdrop", "badgeTheme"],
    },
    tier: {
      type: String,
      enum: ["common", "rare", "epic", "legendary", "mythic"],
      default: "common",
    },
    price: { type: Number, required: true, min: 0 },
    icon: { type: String, default: "gift" },
    effect: { type: String },
    perkType: {
      type: String,
      enum: ["streak-freeze", "xp-boost"],
    },
    perkQuantity: { type: Number, default: 1 },
    sortOrder: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    xpCost: { type: Number },
    claimedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  },
  { timestamps: true }
);

export const Reward = mongoose.model<RewardDocument>("Reward", rewardSchema);
