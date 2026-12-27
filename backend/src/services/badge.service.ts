import User from '../models/user.model';
import { createNotification } from '../utils/notify';

export type BadgeCategory = 'goals' | 'consistency' | 'mastery';
export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface BadgeStats {
  completedGoals: number;
  completedMilestones: number;
  completedActions: number;
  xp: number;
  longestStreak: number;
  currentStreak: number;
  level: number;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
  requirement: string;
  category: BadgeCategory;
  rarity: BadgeRarity;
  metric: keyof BadgeStats;
  target: number;
}

/**
 * Single source of truth for every badge the app can award. Progress is
 * derived from real user stats, so the trophy cabinet can show locked badges
 * with honest, live progress.
 */
export const BADGE_CATALOG: BadgeDefinition[] = [
  {
    id: 'first-step',
    name: 'First Step',
    description: 'You completed your first goal. The hardest step is behind you.',
    requirement: 'Complete 1 goal',
    category: 'goals',
    rarity: 'common',
    metric: 'completedGoals',
    target: 1,
  },
  {
    id: 'goal-getter',
    name: 'Goal Getter',
    description: 'Five goals completed. You turn plans into finished work.',
    requirement: 'Complete 5 goals',
    category: 'goals',
    rarity: 'rare',
    metric: 'completedGoals',
    target: 5,
  },
  {
    id: 'goal-master',
    name: 'Goal Master',
    description: 'Fifteen goals completed. You have a system that works.',
    requirement: 'Complete 15 goals',
    category: 'goals',
    rarity: 'epic',
    metric: 'completedGoals',
    target: 15,
  },
  {
    id: 'milestone-maker',
    name: 'Milestone Maker',
    description: 'Five milestones checked off on the way to bigger things.',
    requirement: 'Complete 5 milestones',
    category: 'goals',
    rarity: 'common',
    metric: 'completedMilestones',
    target: 5,
  },
  {
    id: 'path-builder',
    name: 'Path Builder',
    description: 'Twenty-five milestones completed. You know how to break down a mountain.',
    requirement: 'Complete 25 milestones',
    category: 'goals',
    rarity: 'legendary',
    metric: 'completedMilestones',
    target: 25,
  },
  {
    id: 'streak-star',
    name: 'Streak Star',
    description: 'Seven days in a row. Consistency is starting to stick.',
    requirement: 'Reach a 7-day streak',
    category: 'consistency',
    rarity: 'common',
    metric: 'longestStreak',
    target: 7,
  },
  {
    id: 'daily-hero',
    name: 'Daily Hero',
    description: 'Twenty-one consecutive days of showing up for yourself.',
    requirement: 'Reach a 21-day streak',
    category: 'consistency',
    rarity: 'rare',
    metric: 'longestStreak',
    target: 21,
  },
  {
    id: 'unstoppable',
    name: 'Unstoppable',
    description: 'One hundred days in a row. This is who you are now.',
    requirement: 'Reach a 100-day streak',
    category: 'consistency',
    rarity: 'mythic',
    metric: 'longestStreak',
    target: 100,
  },
  {
    id: 'consistency-king',
    name: 'Consistency King',
    description: 'Fifty habits and tasks completed. That is real momentum.',
    requirement: 'Complete 50 tasks or habits',
    category: 'consistency',
    rarity: 'rare',
    metric: 'completedActions',
    target: 50,
  },
  {
    id: 'century-club',
    name: 'Century Club',
    description: '250 completed habits and tasks. A body of work to be proud of.',
    requirement: 'Complete 250 tasks or habits',
    category: 'consistency',
    rarity: 'epic',
    metric: 'completedActions',
    target: 250,
  },
  {
    id: 'xp-rookie',
    name: 'XP Rookie',
    description: '500 lifetime XP earned. You are officially underway.',
    requirement: 'Earn 500 lifetime XP',
    category: 'mastery',
    rarity: 'common',
    metric: 'xp',
    target: 500,
  },
  {
    id: 'adept',
    name: 'Adept Forger',
    description: 'Reached Level 5. Your habits have compounded into real skill.',
    requirement: 'Reach Level 5',
    category: 'mastery',
    rarity: 'rare',
    metric: 'level',
    target: 5,
  },
  {
    id: 'xp-champion',
    name: 'XP Champion',
    description: '3,000 lifetime XP earned. A serious body of work.',
    requirement: 'Earn 3,000 lifetime XP',
    category: 'mastery',
    rarity: 'epic',
    metric: 'xp',
    target: 3000,
  },
  {
    id: 'forge-master',
    name: 'Forge Master',
    description: 'Reached the maximum level. You have forged a lasting practice.',
    requirement: 'Reach Level 7',
    category: 'mastery',
    rarity: 'legendary',
    metric: 'level',
    target: 7,
  },
  {
    id: 'xp-legend',
    name: 'XP Legend',
    description: '10,000 lifetime XP earned. A legend in the Forge.',
    requirement: 'Earn 10,000 lifetime XP',
    category: 'mastery',
    rarity: 'mythic',
    metric: 'xp',
    target: 10000,
  },
];

export const getBadgeStats = (user: any): BadgeStats => ({
  completedGoals: user.completedGoals || 0,
  completedMilestones: user.completedMilestones || 0,
  completedActions: user.completedActions || 0,
  xp: user.xp || 0,
  longestStreak: user.longestStreak || 0,
  currentStreak: user.currentStreak || 0,
  level: user.level || 1,
});

const slugify = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/**
 * Adds any newly earned badges to the in-memory user document and queues
 * achievement notifications. Returns the number of badges awarded.
 */
const evaluateBadges = async (user: any): Promise<number> => {
  const stats = getBadgeStats(user);
  const existingTitles = new Set(user.badges.map((badge: any) => badge.title));
  let newlyAwarded = 0;

  for (const badge of BADGE_CATALOG) {
    if (existingTitles.has(badge.name)) continue;
    if (stats[badge.metric] < badge.target) continue;

    user.badges.push({ title: badge.name, achievedAt: new Date() });
    existingTitles.add(badge.name);
    newlyAwarded += 1;

    await createNotification(
      user._id.toString(),
      `Achievement unlocked: ${badge.name} — ${badge.description}`,
      'achievement',
      'gamificationNotifications'
    );
  }

  return newlyAwarded;
};

export const checkAndAwardBadges = async (userId: string) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const awarded = await evaluateBadges(user);
    if (awarded > 0) {
      await user.save();
    }
  } catch (error) {
    console.error('Error checking badges:', error);
  }
};

export interface BadgeCabinetItem {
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

export const getBadgeCabinet = async (userId: string) => {
  await checkAndAwardBadges(userId);

  const user = await User.findById(userId).select(
    'badges completedGoals completedMilestones completedActions xp longestStreak currentStreak level'
  );
  if (!user) throw new Error('User not found');

  const stats = getBadgeStats(user);
  const earnedAtByTitle = new Map<string, Date>();
  for (const badge of user.badges) {
    earnedAtByTitle.set(badge.title, new Date(badge.achievedAt));
  }

  const catalog: BadgeCabinetItem[] = BADGE_CATALOG.map((badge) => {
    const unlockedAt = earnedAtByTitle.get(badge.name);
    const earned = Boolean(unlockedAt);
    const raw = stats[badge.metric] || 0;
    const current = Math.min(raw, badge.target);
    const pct = Math.min(100, Math.round((current / badge.target) * 100));
    const item: BadgeCabinetItem = {
      id: badge.id,
      name: badge.name,
      description: badge.description,
      requirement: badge.requirement,
      category: badge.category,
      rarity: badge.rarity,
      earned,
      progress: { current, raw, target: badge.target, pct },
    };
    if (unlockedAt) {
      item.unlockedAt = unlockedAt.toISOString();
    }
    return item;
  });

  // Keep any legacy badge titles not in the catalog visible in the cabinet.
  const knownTitles = new Set(BADGE_CATALOG.map((badge) => badge.name));
  for (const [title, unlockedAt] of earnedAtByTitle.entries()) {
    if (knownTitles.has(title)) continue;
    catalog.push({
      id: slugify(title),
      name: title,
      description: `Achievement unlocked: ${title}`,
      requirement: 'Earned previously',
      category: 'mastery',
      rarity: 'rare',
      earned: true,
      unlockedAt: unlockedAt.toISOString(),
      progress: { current: 1, raw: 1, target: 1, pct: 100 },
    });
  }

  const earned = catalog
    .filter((badge) => badge.earned)
    .sort(
      (a, b) =>
        new Date(b.unlockedAt || 0).getTime() -
        new Date(a.unlockedAt || 0).getTime()
    )
    .map((badge) => ({
      id: badge.id,
      name: badge.name,
      description: badge.description,
      rarity: badge.rarity,
      category: badge.category,
      unlockedAt: badge.unlockedAt || new Date().toISOString(),
    }));

  return {
    earned,
    catalog,
    stats,
    totalEarned: earned.length,
    total: catalog.length,
  };
};
