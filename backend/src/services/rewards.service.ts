import mongoose from "mongoose";
import { Reward, type RewardDocument, type RewardKind, type RewardSlot, type RewardTier } from "../models/reward.model";
import User from "../models/user.model";
import { createNotification } from "../utils/notify";

export interface CatalogSeed {
  slug: string;
  name: string;
  description: string;
  kind: RewardKind;
  slot?: RewardSlot;
  tier: RewardTier;
  price: number;
  icon: string;
  effect?: string | undefined;
  perkType?: "streak-freeze" | "xp-boost" | undefined;
  perkQuantity?: number | undefined;
  sortOrder: number;
}

/**
 * Canonical reward catalog. Forge Coins are earned at 1 coin per 5 XP, so
 * prices are tuned around that curve: a few quick wins, mid-tier cosmetics,
 * and aspirational pieces that take weeks of consistency.
 */
export const REWARD_CATALOG: CatalogSeed[] = [
  {
    slug: "frame-spark",
    name: "Spark Frame",
    description: "A complete energy ring with a white pulse that races around your avatar in your theme color.",
    kind: "cosmetic",
    slot: "frame",
    tier: "common",
    price: 45,
    icon: "frame",
    effect: "frame-spark",
    sortOrder: 10,
  },
  {
    slug: "backdrop-blueprint",
    name: "Blueprint Backdrop",
    description: "A faint drafting grid behind your workspace. For people who like their plans visible.",
    kind: "cosmetic",
    slot: "backdrop",
    tier: "common",
    price: 50,
    icon: "grid",
    effect: "backdrop-blueprint",
    sortOrder: 20,
  },
  {
    slug: "backdrop-dots",
    name: "Dot Grid Backdrop",
    description: "A soft field of glowing dots behind your workspace. Clean and calm.",
    kind: "cosmetic",
    slot: "backdrop",
    tier: "rare",
    price: 95,
    icon: "dots",
    effect: "backdrop-dots",
    sortOrder: 55,
  },
  {
    slug: "theme-tide",
    name: "Tidal Focus Theme",
    description: "Swaps your accent to calm sea-blue. Cool, clear, and easy on late-night eyes.",
    kind: "cosmetic",
    slot: "theme",
    tier: "rare",
    price: 80,
    icon: "palette",
    effect: "theme-tide",
    sortOrder: 30,
  },
  {
    slug: "theme-ember",
    name: "Ember Forge Theme",
    description: "Warm copper highlights for a workspace that feels like a lit forge.",
    kind: "cosmetic",
    slot: "theme",
    tier: "rare",
    price: 90,
    icon: "flame",
    effect: "theme-ember",
    sortOrder: 40,
  },
  {
    slug: "perk-streak-freeze",
    name: "Streak Freeze",
    description: "Protects your streak automatically for one missed day. Stacks up to 10.",
    kind: "perk",
    tier: "rare",
    price: 90,
    icon: "snowflake",
    effect: "protect-streak",
    perkType: "streak-freeze",
    perkQuantity: 1,
    sortOrder: 50,
  },
  {
    slug: "frame-orbit",
    name: "Orbit Frame",
    description: "A thin full ring with two glowing satellites that circle your avatar.",
    kind: "cosmetic",
    slot: "frame",
    tier: "rare",
    price: 110,
    icon: "orbit",
    effect: "frame-orbit",
    sortOrder: 60,
  },
  {
    slug: "title-forgemaster",
    name: "Forgemaster Title",
    description: "Display \"Forgemaster\" beneath your name across the workspace.",
    kind: "cosmetic",
    slot: "title",
    tier: "rare",
    price: 120,
    icon: "tag",
    effect: "Forgemaster",
    sortOrder: 70,
  },
  {
    slug: "title-pathfinder",
    name: "Pathfinder Title",
    description: "Display \"Pathfinder\" beneath your name across the workspace.",
    kind: "cosmetic",
    slot: "title",
    tier: "rare",
    price: 135,
    icon: "tag",
    effect: "Pathfinder",
    sortOrder: 75,
  },
  {
    slug: "badge-theme-gilded",
    name: "Gilded Medal Wall",
    description: "Dresses your trophy cabinet in warm gold trim. Earned badges shine a little brighter.",
    kind: "cosmetic",
    slot: "badgeTheme",
    tier: "rare",
    price: 140,
    icon: "medal",
    effect: "badge-theme-gilded",
    sortOrder: 80,
  },
  {
    slug: "perk-xp-boost",
    name: "Double XP Boost",
    description: "Your next completed habit or task awards double XP — and double coins.",
    kind: "perk",
    tier: "epic",
    price: 150,
    icon: "zap",
    effect: "double-xp",
    perkType: "xp-boost",
    perkQuantity: 1,
    sortOrder: 90,
  },
  {
    slug: "theme-forest",
    name: "Forest Calm Theme",
    description: "Deep green accents for a grounded, focused workspace.",
    kind: "cosmetic",
    slot: "theme",
    tier: "epic",
    price: 160,
    icon: "trees",
    effect: "theme-forest",
    sortOrder: 100,
  },
  {
    slug: "frame-prism",
    name: "Prism Frame",
    description: "A full rainbow ring that slowly turns around your avatar.",
    kind: "cosmetic",
    slot: "frame",
    tier: "epic",
    price: 195,
    icon: "prism",
    effect: "frame-prism",
    sortOrder: 105,
  },
  {
    slug: "title-relentless",
    name: "Relentless Title",
    description: "Display \"Relentless\" beneath your name across the workspace.",
    kind: "cosmetic",
    slot: "title",
    tier: "epic",
    price: 200,
    icon: "tag",
    effect: "Relentless",
    sortOrder: 110,
  },
  {
    slug: "backdrop-constellation",
    name: "Constellation Backdrop",
    description: "A star-field with twinkling stars and a shooting star now and then. For big-picture thinkers.",
    kind: "cosmetic",
    slot: "backdrop",
    tier: "epic",
    price: 190,
    icon: "stars",
    effect: "backdrop-constellation",
    sortOrder: 120,
  },
  {
    slug: "badge-theme-obsidian",
    name: "Obsidian Medal Wall",
    description: "A darker, sharper cabinet finish with silver hairlines for your medal collection.",
    kind: "cosmetic",
    slot: "badgeTheme",
    tier: "epic",
    price: 220,
    icon: "medal",
    effect: "badge-theme-obsidian",
    sortOrder: 130,
  },
  {
    slug: "perk-streak-freeze-bundle",
    name: "Streak Freeze ×3",
    description: "Three Streak Freezes at a better rate. Stock up before a busy week.",
    kind: "perk",
    tier: "epic",
    price: 230,
    icon: "snowflake",
    effect: "protect-streak",
    perkType: "streak-freeze",
    perkQuantity: 3,
    sortOrder: 140,
  },
  {
    slug: "theme-rose",
    name: "Rose Quartz Theme",
    description: "A limited-run rose accent for your workspace. Bold, warm, unmistakably yours.",
    kind: "cosmetic",
    slot: "theme",
    tier: "legendary",
    price: 280,
    icon: "palette",
    effect: "theme-rose",
    sortOrder: 150,
  },
  {
    slug: "backdrop-aurora",
    name: "Aurora Backdrop",
    description: "Slow ribbons of colored light drift behind your workspace.",
    kind: "cosmetic",
    slot: "backdrop",
    tier: "legendary",
    price: 300,
    icon: "waves",
    effect: "backdrop-aurora",
    sortOrder: 155,
  },
  {
    slug: "frame-gold",
    name: "Gilded Frame",
    description: "An ornate gold ring with a slow shine that sweeps around your avatar. Reserved for consistent finishers.",
    kind: "cosmetic",
    slot: "frame",
    tier: "legendary",
    price: 320,
    icon: "frame",
    effect: "frame-gold",
    sortOrder: 160,
  },
  {
    slug: "title-ascendant",
    name: "Ascendant Title",
    description: "Display \"Ascendant\" beneath your name across the workspace.",
    kind: "cosmetic",
    slot: "title",
    tier: "legendary",
    price: 360,
    icon: "crown",
    effect: "Ascendant",
    sortOrder: 165,
  },
  {
    slug: "theme-royal",
    name: "Royal Gold Theme",
    description: "Rich royal gold across the workspace with deep violet accents. The full trophy-room treatment.",
    kind: "cosmetic",
    slot: "theme",
    tier: "legendary",
    price: 380,
    icon: "crown",
    effect: "theme-royal",
    sortOrder: 170,
  },
  {
    slug: "backdrop-emberdrift",
    name: "Ember Drift Backdrop",
    description: "Warm sparks rise slowly behind your workspace like a living forge.",
    kind: "cosmetic",
    slot: "backdrop",
    tier: "mythic",
    price: 420,
    icon: "flame",
    effect: "backdrop-emberdrift",
    sortOrder: 175,
  },
  {
    slug: "frame-pulse",
    name: "Pulse Frame",
    description: "A double ring that breathes light outward in a steady rhythm.",
    kind: "cosmetic",
    slot: "frame",
    tier: "mythic",
    price: 450,
    icon: "pulse",
    effect: "frame-pulse",
    sortOrder: 177,
  },
  {
    slug: "title-legend",
    name: "Legend of Skill Forge Title",
    description: "Display \"Legend of Skill Forge\" beneath your name. The rarest title in the shop.",
    kind: "cosmetic",
    slot: "title",
    tier: "mythic",
    price: 500,
    icon: "crown",
    effect: "Legend of Skill Forge",
    sortOrder: 180,
  },
];

let catalogReady = false;

/** Idempotently upserts the canonical catalog so a fresh DB works immediately. */
export const ensureRewardCatalog = async (): Promise<void> => {
  if (catalogReady) {
    const count = await Reward.estimatedDocumentCount();
    if (count > 0) return;
  }

  const operations = REWARD_CATALOG.map((item) => ({
    updateOne: {
      filter: { slug: item.slug },
      update: {
        $set: {
          ...item,
          active: true,
        },
      },
      upsert: true,
    },
  }));

  if (operations.length > 0) {
    await Reward.bulkWrite(operations, { ordered: false });
  }
  // Retire catalog entries that were replaced by newer cosmetics.
  await Reward.updateMany(
    { slug: { $in: ["frame-aurora"] } },
    { $set: { active: false } }
  );
  catalogReady = true;
};

const serializeReward = (reward: RewardDocument | (RewardDocument & { _id: any })) => ({
  _id: reward._id.toString(),
  slug: reward.slug,
  name: reward.name,
  description: reward.description,
  kind: reward.kind,
  slot: reward.slot ?? null,
  tier: reward.tier,
  price: reward.price,
  icon: reward.icon,
  effect: reward.effect ?? null,
  perkType: reward.perkType ?? null,
  perkQuantity: reward.perkQuantity ?? 1,
  sortOrder: reward.sortOrder,
});

type EquippedSlot = RewardSlot;

const emptyEquipped = () => ({
  theme: null as string | null,
  frame: null as string | null,
  title: null as string | null,
  backdrop: null as string | null,
  badgeTheme: null as string | null,
});

export const buildShopState = async (userId: string) => {
  await ensureRewardCatalog();

  const [user, rewards] = await Promise.all([
    User.findById(userId),
    Reward.find({ active: true }).sort({ sortOrder: 1 }),
  ]);

  if (!user) throw new Error("User not found");

  const ownedCosmetics = (user.ownedRewards || []).filter(
    (item) => item.kind === "cosmetic"
  );
  const ownedBySlug = new Map(ownedCosmetics.map((item) => [item.slug, item]));
  const equipped = {
    ...emptyEquipped(),
    ...(user.equipped || {}),
  };

  const catalog = rewards.map((reward) => {
    const ownedCosmetic = ownedBySlug.get(reward.slug);
    const owned = reward.kind === "cosmetic" ? Boolean(ownedCosmetic) : false;
    const isEquipped =
      reward.kind === "cosmetic" &&
      reward.slot != null &&
      equipped[reward.slot] === reward.slug;

    return {
      ...serializeReward(reward),
      owned,
      equipped: isEquipped,
      affordable: (user.coins || 0) >= reward.price,
      repeatable: reward.kind === "perk",
      acquiredAt: ownedCosmetic?.acquiredAt
        ? new Date(ownedCosmetic.acquiredAt).toISOString()
        : null,
    };
  });

  const inventory = ownedCosmetics
    .map((item) => ({
      rewardId: item.rewardId,
      slug: item.slug,
      name: item.name,
      kind: item.kind,
      slot: item.slot,
      tier: item.tier,
      effect: item.effect ?? null,
      acquiredAt: new Date(item.acquiredAt).toISOString(),
      equipped: item.slot ? equipped[item.slot] === item.slug : false,
    }))
    .sort(
      (a, b) =>
        new Date(b.acquiredAt).getTime() - new Date(a.acquiredAt).getTime()
    );

  const customRewards = [...(user.customRewards || [])]
    .map((item: any) => ({
      _id: item._id.toString(),
      name: item.name,
      description: item.description ?? "",
      cost: item.cost,
      status: item.status || "active",
      createdAt: item.createdAt
        ? new Date(item.createdAt).toISOString()
        : new Date().toISOString(),
      redeemedAt: item.redeemedAt
        ? new Date(item.redeemedAt).toISOString()
        : null,
    }))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return {
    balance: {
      coins: user.coins || 0,
      streakFreezes: user.streakFreezes || 0,
      xpBoosts: user.xpBoosts || 0,
    },
    catalog,
    inventory,
    customRewards,
    equipped,
  };
};

const findReward = async (rewardId: string) => {
  if (mongoose.Types.ObjectId.isValid(rewardId)) {
    const byId = await Reward.findById(rewardId);
    if (byId) return byId;
  }
  return Reward.findOne({ slug: rewardId });
};

export const claimRewardForUser = async (userId: string, rewardId: string) => {
  await ensureRewardCatalog();

  const [user, reward] = await Promise.all([
    User.findById(userId),
    findReward(rewardId),
  ]);

  if (!user) throw new Error("User not found");
  if (!reward || !reward.active) throw new Error("Reward not found");

  if (user.coins < reward.price) {
    throw new Error(
      `Not enough Forge Coins. You have ${user.coins}, but need ${reward.price}.`
    );
  }

  if (reward.kind === "cosmetic") {
    const alreadyOwned = (user.ownedRewards || []).some(
      (item) => item.slug === reward.slug
    );
    if (alreadyOwned) throw new Error("You already own this reward");

    user.coins -= reward.price;
    user.ownedRewards.push({
      rewardId: String(reward._id),
      slug: reward.slug,
      name: reward.name,
      kind: "cosmetic",
      slot: reward.slot as EquippedSlot,
      tier: reward.tier,
      ...(reward.effect ? { effect: reward.effect } : {}),
      acquiredAt: new Date(),
    });
  } else {
    user.coins -= reward.price;
    const quantity = reward.perkQuantity || 1;
    if (reward.perkType === "streak-freeze") {
      user.streakFreezes = Math.min(10, (user.streakFreezes || 0) + quantity);
    } else if (reward.perkType === "xp-boost") {
      user.xpBoosts = (user.xpBoosts || 0) + quantity;
    } else {
      throw new Error("Unknown perk type");
    }
  }

  await user.save();

  const perkMessage =
    reward.kind === "perk"
      ? `Reward claimed: ${reward.name} — ${reward.perkQuantity || 1} use${
          (reward.perkQuantity || 1) === 1 ? "" : "s"
        } added to your perks.`
      : `Reward unlocked: ${reward.name} — now in your inventory.`;

  await createNotification(user._id.toString(), perkMessage, "achievement", "gamificationNotifications");

  return {
    message:
      reward.kind === "perk"
        ? `${reward.name} added to your perks`
        : `${reward.name} is now yours`,
    shop: await buildShopState(userId),
  };
};

export const equipRewardForUser = async (userId: string, rewardId: string) => {
  await ensureRewardCatalog();

  const [user, reward] = await Promise.all([
    User.findById(userId),
    findReward(rewardId),
  ]);

  if (!user) throw new Error("User not found");
  if (!reward || reward.kind !== "cosmetic" || !reward.slot) {
    throw new Error("Only owned cosmetics can be equipped");
  }

  const owned = (user.ownedRewards || []).find(
    (item) => item.slug === reward.slug
  );
  if (!owned) throw new Error("You do not own this reward");

  if (!user.equipped) {
    (user as any).equipped = emptyEquipped();
  }
  (user.equipped as any)[reward.slot] = reward.slug;
  await user.save();

  return {
    message: `${reward.name} equipped`,
    shop: await buildShopState(userId),
  };
};

export const unequipRewardForUser = async (userId: string, rewardId: string) => {
  await ensureRewardCatalog();

  const [user, reward] = await Promise.all([
    User.findById(userId),
    findReward(rewardId),
  ]);

  if (!user) throw new Error("User not found");
  if (!reward || reward.kind !== "cosmetic" || !reward.slot) {
    throw new Error("Only owned cosmetics can be unequipped");
  }

  const owned = (user.ownedRewards || []).find(
    (item) => item.slug === reward.slug
  );
  if (!owned) throw new Error("You do not own this reward");

  if (!user.equipped) {
    (user as any).equipped = emptyEquipped();
  }
  if ((user.equipped as any)[reward.slot] === reward.slug) {
    (user.equipped as any)[reward.slot] = null;
  }
  await user.save();

  return {
    message: `${reward.name} unequipped`,
    shop: await buildShopState(userId),
  };
};

const sanitizeCustomInput = (body: any) => {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const rawCost = Number(body.cost);
  const cost = Number.isFinite(rawCost) ? Math.floor(rawCost) : NaN;

  if (!name) throw new Error("Reward name is required");
  if (name.length > 80) throw new Error("Reward name must be 80 characters or fewer");
  if (!Number.isFinite(cost) || cost < 1) {
    throw new Error("Cost must be at least 1 Forge Coin");
  }
  if (cost > 1_000_000) throw new Error("Cost cannot exceed 1,000,000 Forge Coins");

  return { name, description: description.slice(0, 240), cost };
};

export const createCustomRewardForUser = async (userId: string, body: any) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const input = sanitizeCustomInput(body);
  user.customRewards.push({
    name: input.name,
    description: input.description,
    cost: input.cost,
    status: "active",
    createdAt: new Date(),
  } as any);
  await user.save();

  return {
    message: "Real-life reward created",
    shop: await buildShopState(userId),
  };
};

export const updateCustomRewardForUser = async (
  userId: string,
  customId: string,
  body: any
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const existing = (user.customRewards as any[]).find(
    (item) => item._id.toString() === customId
  );
  if (!existing) throw new Error("Custom reward not found");
  if (existing.status === "redeemed") {
    throw new Error("Redeemed rewards can no longer be edited");
  }

  const input = sanitizeCustomInput(body);
  existing.name = input.name;
  existing.description = input.description;
  existing.cost = input.cost;
  await user.save();

  return {
    message: "Real-life reward updated",
    shop: await buildShopState(userId),
  };
};

export const deleteCustomRewardForUser = async (
  userId: string,
  customId: string
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const before = user.customRewards.length;
  (user as any).customRewards = (user.customRewards as any[]).filter(
    (item) => item._id.toString() !== customId
  );
  if ((user.customRewards as any[]).length === before) {
    throw new Error("Custom reward not found");
  }
  await user.save();

  return {
    message: "Real-life reward deleted",
    shop: await buildShopState(userId),
  };
};

export const redeemCustomRewardForUser = async (
  userId: string,
  customId: string
) => {
  const user = await User.findById(userId);
  if (!user) throw new Error("User not found");

  const existing = (user.customRewards as any[]).find(
    (item) => item._id.toString() === customId
  );
  if (!existing) throw new Error("Custom reward not found");
  if (existing.status === "redeemed") throw new Error("Reward already redeemed");
  if (user.coins < existing.cost) {
    throw new Error(
      `Not enough Forge Coins. You have ${user.coins}, but need ${existing.cost}.`
    );
  }

  user.coins -= existing.cost;
  existing.status = "redeemed";
  existing.redeemedAt = new Date();
  await user.save();

  await createNotification(
    user._id.toString(),
    `Real-life reward redeemed: ${existing.name}. Enjoy it — you earned it.`,
    "achievement",
    "gamificationNotifications"
  );

  return {
    message: `${existing.name} redeemed`,
    shop: await buildShopState(userId),
  };
};

/**
 * Legacy-compatible claimable list: affordable rewards that are not owned.
 */
export const getClaimableRewards = async (userId: string) => {
  const shop = await buildShopState(userId);
  return shop.catalog.filter(
    (item) =>
      item.affordable && (item.kind === "perk" || !item.owned)
  );
};
