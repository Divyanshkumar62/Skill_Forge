import mongoose, {Schema, Document} from "mongoose"
import bcrypt from "bcrypt"

export interface IUser extends Document {
    _id: string;
    name: string;
    email: string;
    password: string;
    xp: number;
    level: number;
    coins: number;
    completedGoals: number;
    completedMilestones: number;
    completedActions: number;
    streakFreezes: number;
    xpBoosts: number;
    equipped: {
        theme: string | null;
        frame: string | null;
        title: string | null;
        backdrop: string | null;
        badgeTheme: string | null;
    };
    ownedRewards: Array<{
        rewardId: string;
        slug: string;
        name: string;
        kind: "cosmetic";
        slot: "theme" | "frame" | "title" | "backdrop" | "badgeTheme";
        tier: string;
        effect?: string | undefined;
        acquiredAt: Date;
    }>;
    customRewards: Array<{
        _id?: any;
        name: string;
        description?: string;
        cost: number;
        status: "active" | "redeemed";
        createdAt: Date;
        redeemedAt?: Date;
    }>;
    badges: Array<{
        title: string;
        achievedAt: Date;
    }>;
    profile: {
        headline: string;
        bio: string;
        location: string;
        website: string;
        timezone: string;
        avatarAccent: "violet" | "azure" | "gold" | "rose" | "emerald";
        createdAt?: Date | null;
        updatedAt?: Date | null;
    };
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: Date;
    notificationPreferences: {
        habitReminders: boolean;
        goalReminders: boolean;
        milestoneReminders: boolean;
        streakReminders: boolean;
        gamificationNotifications: boolean;
        weeklyReports: boolean;
    };
    comparePassword(password: string): Promise<boolean>
}

const userSchema: Schema<IUser> = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    xp: {
      type: Number,
      default: 0,
    },
    level: {
      type: Number,
      default: 1,
    },
    coins: {
      type: Number,
      default: 0,
    },
    completedGoals: {
      type: Number,
      default: 0,
    },
    completedMilestones: {
      type: Number,
      default: 0,
    },
    completedActions: {
      type: Number,
      default: 0,
    },
    streakFreezes: {
      type: Number,
      default: 0,
    },
    xpBoosts: {
      type: Number,
      default: 0,
    },
    equipped: {
      theme: {
        type: String,
        default: null,
      },
      frame: {
        type: String,
        default: null,
      },
      title: {
        type: String,
        default: null,
      },
      backdrop: {
        type: String,
        default: null,
      },
      badgeTheme: {
        type: String,
        default: null,
      },
    },
    ownedRewards: [
      {
        rewardId: { type: String, required: true },
        slug: { type: String, required: true },
        name: { type: String, required: true },
        kind: { type: String, default: "cosmetic" },
        slot: {
          type: String,
          enum: ["theme", "frame", "title", "backdrop", "badgeTheme"],
          required: true,
        },
        tier: { type: String, default: "common" },
        effect: { type: String },
        acquiredAt: { type: Date, default: Date.now },
      },
    ],
    customRewards: [
      {
        name: { type: String, required: true },
        description: { type: String },
        cost: { type: Number, required: true, min: 1 },
        status: {
          type: String,
          enum: ["active", "redeemed"],
          default: "active",
        },
        createdAt: { type: Date, default: Date.now },
        redeemedAt: { type: Date },
      },
    ],
    badges: [
      {
        title: String,
        achievedAt: Date,
      },
    ],
    profile: {
        headline: {
            type: String,
            default: "",
        },
        bio: {
            type: String,
            default: "",
        },
        location: {
            type: String,
            default: "",
        },
        website: {
            type: String,
            default: "",
        },
        timezone: {
            type: String,
            default: "UTC",
        },
        avatarAccent: {
            type: String,
            enum: ["violet", "azure", "gold", "rose", "emerald"],
            default: "violet",
        },
        createdAt: {
            type: Date,
            default: null,
        },
        updatedAt: {
            type: Date,
            default: null,
        },
    },
    currentStreak: {
        type: Number,
        default: 0,
      },
    longestStreak: {
        type: Number,
        default: 0,
      },
    lastActivityDate: {
        type: Date,
      },
    notificationPreferences: {
        habitReminders: {
            type: Boolean,
            default: true,
        },
        goalReminders: {
            type: Boolean,
            default: true,
        },
        milestoneReminders: {
            type: Boolean,
            default: true,
        },
        streakReminders: {
            type: Boolean,
            default: true,
        },
        gamificationNotifications: {
            type: Boolean,
            default: true,
        },
        weeklyReports: {
            type: Boolean,
            default: true,
        },
    },
  },
  { timestamps: true }
);

userSchema.index({ lastActivityDate: -1 });
userSchema.index({ currentStreak: -1 });
userSchema.index({ level: -1 });

userSchema.pre("save", async function (next) {
    if(!this.isModified("password"))
        return next()
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt);
    next()
})

userSchema.methods['comparePassword'] = async function (password: string){
    return await bcrypt.compare(password, this['password']);
}

export default mongoose.model<IUser>("User", userSchema)
