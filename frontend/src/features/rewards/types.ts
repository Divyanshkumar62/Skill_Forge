export type RewardKind = 'cosmetic' | 'perk';
export type RewardSlot = 'theme' | 'frame' | 'title' | 'backdrop' | 'badgeTheme';
export type RewardTier = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type PerkType = 'streak-freeze' | 'xp-boost';

export interface RewardCatalogItem {
  _id: string;
  slug: string;
  name: string;
  description: string;
  kind: RewardKind;
  slot: RewardSlot | null;
  tier: RewardTier;
  price: number;
  icon: string;
  effect: string | null;
  perkType: PerkType | null;
  perkQuantity: number;
  sortOrder: number;
  owned: boolean;
  equipped: boolean;
  affordable: boolean;
  repeatable: boolean;
  acquiredAt: string | null;
}

export interface OwnedReward {
  rewardId: string;
  slug: string;
  name: string;
  kind: 'cosmetic';
  slot: RewardSlot;
  tier: RewardTier;
  effect: string | null;
  acquiredAt: string;
  equipped: boolean;
}

export interface CustomReward {
  _id: string;
  name: string;
  description: string;
  cost: number;
  status: 'active' | 'redeemed';
  createdAt: string;
  redeemedAt: string | null;
}

export interface EquippedCosmetics {
  theme: string | null;
  frame: string | null;
  title: string | null;
  backdrop: string | null;
  badgeTheme: string | null;
}

export interface RewardBalance {
  coins: number;
  streakFreezes: number;
  xpBoosts: number;
}

export interface RewardShop {
  balance: RewardBalance;
  catalog: RewardCatalogItem[];
  inventory: OwnedReward[];
  customRewards: CustomReward[];
  equipped: EquippedCosmetics;
}

export interface CustomRewardInput {
  name: string;
  description?: string;
  cost: number;
}

export interface RewardShopResponse {
  message: string;
  shop: RewardShop;
}
