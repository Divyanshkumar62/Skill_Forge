import API from "../lib/api";

export type BadgeCategory = "goals" | "consistency" | "mastery";
export type BadgeRarity = "common" | "rare" | "epic" | "legendary" | "mythic";

export interface CabinetBadge {
  id: string;
  name: string;
  description: string;
  requirement: string;
  category: BadgeCategory;
  rarity: BadgeRarity;
  earned: boolean;
  unlockedAt?: string;
  progress: {
    current: number;
    raw: number;
    target: number;
    pct: number;
  };
}

export interface BadgeCabinet {
  earned: Array<{
    id: string;
    name: string;
    description: string;
    rarity: BadgeRarity;
    category: BadgeCategory;
    unlockedAt: string;
  }>;
  catalog: CabinetBadge[];
  stats: {
    completedGoals: number;
    completedMilestones: number;
    completedActions: number;
    xp: number;
    longestStreak: number;
    currentStreak: number;
    level: number;
  };
  totalEarned: number;
  total: number;
}

export interface FrontendBadge {
  _id: string;
  name: string;
  description: string;
  icon: string;
  rarity: BadgeRarity;
  category: BadgeCategory;
  unlockedAt: string;
}

export const getBadgeCabinet = async (): Promise<BadgeCabinet> => {
  const response = await API.get<BadgeCabinet>("/badges");
  return response.data;
};

export const toFrontendBadges = (cabinet: BadgeCabinet): FrontendBadge[] =>
  cabinet.earned.map((badge) => ({
    _id: badge.id,
    name: badge.name,
    description: badge.description,
    icon: badge.id,
    rarity: badge.rarity,
    category: badge.category,
    unlockedAt: new Date(badge.unlockedAt).toISOString(),
  }));
