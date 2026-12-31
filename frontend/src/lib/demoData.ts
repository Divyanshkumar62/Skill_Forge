import { calculateLevel, coinsForXp } from './xp';
import type { UserProfile } from './profile';

/**
 * Demo fixtures for local UI review (VITE_DEMO_MODE=true).
 * Shapes mirror the real backend responses. Everything is in-memory —
 * mutations persist until the page is reloaded.
 */

const daysAgo = (days: number, hour = 9): Date => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d;
};

const dateKey = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const todayKey = (): string => dateKey(new Date());

const pseudoRandom = (seed: number): number => {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
};

/**
 * Demo login baseline. Deterministic and coherent with the profile's streak
 * stats so the heatmap, weekly chart, and Fire streak tell the same story:
 * - 27-day current streak (today back 26 days)
 * - 41-day longest streak earlier in the year (85-125 days ago)
 * - lighter activity on the remaining days, weaker on weekends
 */
function buildLoginHistory(): Record<string, number> {
  const logins: Record<string, number> = {};
  const currentStreakDays = 27;
  const longestStreakEnd = 85;
  const longestStreakStart = longestStreakEnd + 41 - 1;
  // Keep one clear off day around each forced streak so the math stays exact.
  const forcedOffDays = new Set([
    currentStreakDays,
    longestStreakEnd - 1,
    longestStreakStart + 1,
  ]);

  for (let i = 0; i <= 370; i += 1) {
    let loggedIn = false;
    if (i < currentStreakDays) {
      loggedIn = true;
    } else if (i >= longestStreakEnd && i <= longestStreakStart) {
      loggedIn = true;
    } else if (!forcedOffDays.has(i)) {
      const date = daysAgo(i);
      const weekend = date.getDay() === 0 || date.getDay() === 6;
      const chance = weekend ? 0.36 : 0.72;
      loggedIn = pseudoRandom(i * 7.13 + 11) < chance;
    }
    if (loggedIn) {
      logins[dateKey(daysAgo(i))] = 1;
    }
  }

  return logins;
}

interface DemoHabit {
  _id: string;
  title: string;
  description: string;
  frequency: 'daily' | 'weekly' | 'custom';
  daysOfWeek?: number[];
  user: string;
  completedDates: string[];
  streakCount: number;
  lastCompletedDate?: string;
  xpReward: number;
  pinned?: boolean;
  createdAt: string;
  updatedAt: string;
}

interface DemoTask {
  _id: string;
  user: string;
  goal?: string;
  habit?: string;
  title: string;
  description?: string;
  dueDate: string;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface DemoMilestone {
  _id: string;
  title: string;
  description?: string;
  completed: boolean;
}

interface DemoGoal {
  _id: string;
  title: string;
  description?: string;
  milestones: DemoMilestone[];
  status: 'pending' | 'in-progress' | 'completed';
  progress: number;
  dueDate?: string;
  owner: string;
  createdAt: string;
  updatedAt: string;
}

interface DemoNotification {
  _id: string;
  user: string;
  message: string;
  type: 'achievement' | 'gamification' | 'goal' | 'reminder' | 'milestone' | 'tip' | 'general';
  read: boolean;
  createdAt: string;
}

export type DemoRewardKind = 'cosmetic' | 'perk';
export type DemoRewardSlot = 'theme' | 'frame' | 'title' | 'backdrop' | 'badgeTheme';
export type DemoTier = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface DemoRewardCatalogItem {
  _id: string;
  slug: string;
  name: string;
  description: string;
  kind: DemoRewardKind;
  slot?: DemoRewardSlot;
  tier: DemoTier;
  price: number;
  icon: string;
  effect: string;
  perkType?: 'streak-freeze' | 'xp-boost';
  perkQuantity?: number;
  sortOrder: number;
}

/** Mirrors backend/src/services/rewards.service.ts REWARD_CATALOG. */
export const DEMO_REWARD_CATALOG: DemoRewardCatalogItem[] = [
  {
    _id: 'frame-spark',
    slug: 'frame-spark',
    name: 'Spark Frame',
    description: 'A complete energy ring with a white pulse that races around your avatar in your theme color.',
    kind: 'cosmetic',
    slot: 'frame',
    tier: 'common',
    price: 45,
    icon: 'frame',
    effect: 'frame-spark',
    sortOrder: 10,
  },
  {
    _id: 'backdrop-blueprint',
    slug: 'backdrop-blueprint',
    name: 'Blueprint Backdrop',
    description: 'A faint drafting grid behind your workspace. For people who like their plans visible.',
    kind: 'cosmetic',
    slot: 'backdrop',
    tier: 'common',
    price: 50,
    icon: 'grid',
    effect: 'backdrop-blueprint',
    sortOrder: 20,
  },
  {
    _id: 'backdrop-dots',
    slug: 'backdrop-dots',
    name: 'Dot Grid Backdrop',
    description: 'A soft field of glowing dots behind your workspace. Clean and calm.',
    kind: 'cosmetic',
    slot: 'backdrop',
    tier: 'rare',
    price: 95,
    icon: 'dots',
    effect: 'backdrop-dots',
    sortOrder: 55,
  },
  {
    _id: 'theme-tide',
    slug: 'theme-tide',
    name: 'Tidal Focus Theme',
    description: 'Swaps your accent to calm sea-blue. Cool, clear, and easy on late-night eyes.',
    kind: 'cosmetic',
    slot: 'theme',
    tier: 'rare',
    price: 80,
    icon: 'palette',
    effect: 'theme-tide',
    sortOrder: 30,
  },
  {
    _id: 'theme-ember',
    slug: 'theme-ember',
    name: 'Ember Forge Theme',
    description: 'Warm copper highlights for a workspace that feels like a lit forge.',
    kind: 'cosmetic',
    slot: 'theme',
    tier: 'rare',
    price: 90,
    icon: 'flame',
    effect: 'theme-ember',
    sortOrder: 40,
  },
  {
    _id: 'perk-streak-freeze',
    slug: 'perk-streak-freeze',
    name: 'Streak Freeze',
    description: 'Protects your streak automatically for one missed day. Stacks up to 10.',
    kind: 'perk',
    tier: 'rare',
    price: 90,
    icon: 'snowflake',
    effect: 'protect-streak',
    perkType: 'streak-freeze',
    perkQuantity: 1,
    sortOrder: 50,
  },
  {
    _id: 'frame-orbit',
    slug: 'frame-orbit',
    name: 'Orbit Frame',
    description: 'A thin full ring with two glowing satellites that circle your avatar.',
    kind: 'cosmetic',
    slot: 'frame',
    tier: 'rare',
    price: 110,
    icon: 'orbit',
    effect: 'frame-orbit',
    sortOrder: 60,
  },
  {
    _id: 'title-forgemaster',
    slug: 'title-forgemaster',
    name: 'Forgemaster Title',
    description: 'Display "Forgemaster" beneath your name across the workspace.',
    kind: 'cosmetic',
    slot: 'title',
    tier: 'rare',
    price: 120,
    icon: 'tag',
    effect: 'Forgemaster',
    sortOrder: 70,
  },
  {
    _id: 'title-pathfinder',
    slug: 'title-pathfinder',
    name: 'Pathfinder Title',
    description: 'Display "Pathfinder" beneath your name across the workspace.',
    kind: 'cosmetic',
    slot: 'title',
    tier: 'rare',
    price: 135,
    icon: 'tag',
    effect: 'Pathfinder',
    sortOrder: 75,
  },
  {
    _id: 'badge-theme-gilded',
    slug: 'badge-theme-gilded',
    name: 'Gilded Medal Wall',
    description: 'Dresses your trophy cabinet in warm gold trim. Earned badges shine a little brighter.',
    kind: 'cosmetic',
    slot: 'badgeTheme',
    tier: 'rare',
    price: 140,
    icon: 'medal',
    effect: 'badge-theme-gilded',
    sortOrder: 80,
  },
  {
    _id: 'perk-xp-boost',
    slug: 'perk-xp-boost',
    name: 'Double XP Boost',
    description: 'Your next completed habit or task awards double XP — and double coins.',
    kind: 'perk',
    tier: 'epic',
    price: 150,
    icon: 'zap',
    effect: 'double-xp',
    perkType: 'xp-boost',
    perkQuantity: 1,
    sortOrder: 90,
  },
  {
    _id: 'theme-forest',
    slug: 'theme-forest',
    name: 'Forest Calm Theme',
    description: 'Deep green accents for a grounded, focused workspace.',
    kind: 'cosmetic',
    slot: 'theme',
    tier: 'epic',
    price: 160,
    icon: 'trees',
    effect: 'theme-forest',
    sortOrder: 100,
  },
  {
    _id: 'frame-prism',
    slug: 'frame-prism',
    name: 'Prism Frame',
    description: 'A full rainbow ring that slowly turns around your avatar.',
    kind: 'cosmetic',
    slot: 'frame',
    tier: 'epic',
    price: 195,
    icon: 'prism',
    effect: 'frame-prism',
    sortOrder: 105,
  },
  {
    _id: 'title-relentless',
    slug: 'title-relentless',
    name: 'Relentless Title',
    description: 'Display "Relentless" beneath your name across the workspace.',
    kind: 'cosmetic',
    slot: 'title',
    tier: 'epic',
    price: 200,
    icon: 'tag',
    effect: 'Relentless',
    sortOrder: 110,
  },
  {
    _id: 'backdrop-constellation',
    slug: 'backdrop-constellation',
    name: 'Constellation Backdrop',
    description: 'A star-field with twinkling stars and a shooting star now and then. For big-picture thinkers.',
    kind: 'cosmetic',
    slot: 'backdrop',
    tier: 'epic',
    price: 190,
    icon: 'stars',
    effect: 'backdrop-constellation',
    sortOrder: 120,
  },
  {
    _id: 'badge-theme-obsidian',
    slug: 'badge-theme-obsidian',
    name: 'Obsidian Medal Wall',
    description: 'A darker, sharper cabinet finish with silver hairlines for your medal collection.',
    kind: 'cosmetic',
    slot: 'badgeTheme',
    tier: 'epic',
    price: 220,
    icon: 'medal',
    effect: 'badge-theme-obsidian',
    sortOrder: 130,
  },
  {
    _id: 'perk-streak-freeze-bundle',
    slug: 'perk-streak-freeze-bundle',
    name: 'Streak Freeze ×3',
    description: 'Three Streak Freezes at a better rate. Stock up before a busy week.',
    kind: 'perk',
    tier: 'epic',
    price: 230,
    icon: 'snowflake',
    effect: 'protect-streak',
    perkType: 'streak-freeze',
    perkQuantity: 3,
    sortOrder: 140,
  },
  {
    _id: 'theme-rose',
    slug: 'theme-rose',
    name: 'Rose Quartz Theme',
    description: 'A limited-run rose accent for your workspace. Bold, warm, unmistakably yours.',
    kind: 'cosmetic',
    slot: 'theme',
    tier: 'legendary',
    price: 280,
    icon: 'palette',
    effect: 'theme-rose',
    sortOrder: 150,
  },
  {
    _id: 'backdrop-aurora',
    slug: 'backdrop-aurora',
    name: 'Aurora Backdrop',
    description: 'Slow ribbons of colored light drift behind your workspace.',
    kind: 'cosmetic',
    slot: 'backdrop',
    tier: 'legendary',
    price: 300,
    icon: 'waves',
    effect: 'backdrop-aurora',
    sortOrder: 155,
  },
  {
    _id: 'frame-gold',
    slug: 'frame-gold',
    name: 'Gilded Frame',
    description: 'An ornate gold ring with a slow shine that sweeps around your avatar. Reserved for consistent finishers.',
    kind: 'cosmetic',
    slot: 'frame',
    tier: 'legendary',
    price: 320,
    icon: 'frame',
    effect: 'frame-gold',
    sortOrder: 160,
  },
  {
    _id: 'title-ascendant',
    slug: 'title-ascendant',
    name: 'Ascendant Title',
    description: 'Display "Ascendant" beneath your name across the workspace.',
    kind: 'cosmetic',
    slot: 'title',
    tier: 'legendary',
    price: 360,
    icon: 'crown',
    effect: 'Ascendant',
    sortOrder: 165,
  },
  {
    _id: 'theme-royal',
    slug: 'theme-royal',
    name: 'Royal Gold Theme',
    description: 'Rich royal gold across the workspace with deep violet accents. The full trophy-room treatment.',
    kind: 'cosmetic',
    slot: 'theme',
    tier: 'legendary',
    price: 380,
    icon: 'crown',
    effect: 'theme-royal',
    sortOrder: 170,
  },
  {
    _id: 'backdrop-emberdrift',
    slug: 'backdrop-emberdrift',
    name: 'Ember Drift Backdrop',
    description: 'Warm sparks rise slowly behind your workspace like a living forge.',
    kind: 'cosmetic',
    slot: 'backdrop',
    tier: 'mythic',
    price: 420,
    icon: 'flame',
    effect: 'backdrop-emberdrift',
    sortOrder: 175,
  },
  {
    _id: 'frame-pulse',
    slug: 'frame-pulse',
    name: 'Pulse Frame',
    description: 'A double ring that breathes light outward in a steady rhythm.',
    kind: 'cosmetic',
    slot: 'frame',
    tier: 'mythic',
    price: 450,
    icon: 'pulse',
    effect: 'frame-pulse',
    sortOrder: 177,
  },
  {
    _id: 'title-legend',
    slug: 'title-legend',
    name: 'Legend of Skill Forge Title',
    description: 'Display "Legend of Skill Forge" beneath your name. The rarest title in the shop.',
    kind: 'cosmetic',
    slot: 'title',
    tier: 'mythic',
    price: 500,
    icon: 'crown',
    effect: 'Legend of Skill Forge',
    sortOrder: 180,
  },
];

export type DemoBadgeCategory = 'goals' | 'consistency' | 'mastery';
export type DemoBadgeRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

export interface DemoBadgeStats {
  completedGoals: number;
  completedMilestones: number;
  completedActions: number;
  xp: number;
  longestStreak: number;
  currentStreak: number;
  level: number;
}

export interface DemoBadgeDefinition {
  id: string;
  name: string;
  description: string;
  requirement: string;
  category: DemoBadgeCategory;
  rarity: DemoBadgeRarity;
  metric: keyof DemoBadgeStats;
  target: number;
}

/** Mirrors backend/src/services/badge.service.ts BADGE_CATALOG. */
export const DEMO_BADGE_CATALOG: DemoBadgeDefinition[] = [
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

export interface DemoOwnedReward {
  rewardId: string;
  slug: string;
  name: string;
  kind: 'cosmetic';
  slot: DemoRewardSlot;
  tier: DemoTier;
  effect?: string;
  acquiredAt: string;
}

export interface DemoCustomReward {
  _id: string;
  name: string;
  description?: string;
  cost: number;
  status: 'active' | 'redeemed';
  createdAt: string;
  redeemedAt?: string;
}

export interface DemoEquipped {
  theme: string | null;
  frame: string | null;
  title: string | null;
  backdrop: string | null;
  badgeTheme: string | null;
}

export interface DemoState {
  user: {
    id: string;
    _id: string;
    name: string;
    email: string;
    password: string | null;
    xp: number;
    level: number;
    coins: number;
    completedGoals: number;
    completedMilestones: number;
    completedActions: number;
    streakFreezes: number;
    xpBoosts: number;
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: string;
    createdAt: string;
    profile: UserProfile;
    equipped: DemoEquipped;
    badges: Array<{ title: string; achievedAt: string }>;
  };
  ownedRewards: DemoOwnedReward[];
  customRewards: DemoCustomReward[];
  habits: DemoHabit[];
  tasks: DemoTask[];
  goals: DemoGoal[];
  notifications: DemoNotification[];
  preferences: Record<string, boolean>;
  activity: Record<string, number>;
  idCounter: number;
}

const USER_ID = 'demo-user-1';

const completedDays = (count: number, includeToday: boolean): string[] => {
  const dates: string[] = [];
  const start = includeToday ? 0 : 1;
  for (let i = start; i < start + count; i++) {
    dates.push(daysAgo(i).toISOString());
  }
  return dates;
};

/** Most recent weekdays (Mon-Fri), ending yesterday. Used for the workday habit. */
const completedWeekdays = (count: number): string[] => {
  const dates: string[] = [];
  let offset = 1;
  while (dates.length < count) {
    const date = daysAgo(offset);
    const day = date.getDay();
    if (day !== 0 && day !== 6) dates.push(date.toISOString());
    offset += 1;
  }
  return dates;
};

export function createDemoState(): DemoState {
  const now = new Date().toISOString();
  const deepWorkDates = completedWeekdays(6);

  const habits: DemoHabit[] = [
    {
      _id: 'habit-1',
      title: 'Morning stretch',
      description: '10 minutes of mobility work before the day starts.',
      frequency: 'daily',
      user: USER_ID,
      completedDates: completedDays(14, false),
      streakCount: 14,
      lastCompletedDate: daysAgo(1).toISOString(),
      xpReward: 10,
      createdAt: daysAgo(40).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'habit-2',
      title: 'Read 20 pages',
      description: 'Fiction or non-fiction — just keep the pages turning.',
      frequency: 'daily',
      user: USER_ID,
      completedDates: completedDays(9, true),
      streakCount: 9,
      lastCompletedDate: new Date().toISOString(),
      xpReward: 15,
      createdAt: daysAgo(60).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'habit-3',
      title: 'Deep work session',
      description: 'One 90-minute focus block with notifications off.',
      frequency: 'weekly',
      daysOfWeek: [1, 2, 3, 4, 5],
      user: USER_ID,
      completedDates: deepWorkDates,
      streakCount: 6,
      lastCompletedDate: deepWorkDates[0],
      xpReward: 25,
      createdAt: daysAgo(30).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'habit-4',
      title: 'Drink 2L water',
      description: 'Stay hydrated throughout the day.',
      frequency: 'daily',
      user: USER_ID,
      completedDates: completedDays(21, true),
      streakCount: 21,
      lastCompletedDate: new Date().toISOString(),
      xpReward: 10,
      createdAt: daysAgo(75).toISOString(),
      updatedAt: now,
    },
  ];

  const tasks: DemoTask[] = [
    {
      _id: 'task-1',
      user: USER_ID,
      title: 'Finish quarterly report outline',
      description: 'Collect the key metrics and draft the section headings.',
      dueDate: daysAgo(0, 17).toISOString(),
      completed: false,
      createdAt: daysAgo(1).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'task-2',
      user: USER_ID,
      habit: 'habit-1',
      title: '30-minute workout',
      dueDate: daysAgo(0, 8).toISOString(),
      completed: true,
      completedAt: daysAgo(0, 8).toISOString(),
      createdAt: daysAgo(1).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'task-3',
      user: USER_ID,
      goal: 'goal-2',
      title: 'Review open pull requests',
      description: 'Two PRs waiting on feedback.',
      dueDate: daysAgo(0, 18).toISOString(),
      completed: false,
      createdAt: daysAgo(1).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'task-4',
      user: USER_ID,
      title: 'Plan weekend trip',
      description: 'Pick a trail and book the cabin.',
      dueDate: daysAgo(0, 12).toISOString(),
      completed: false,
      createdAt: daysAgo(0).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'task-5',
      user: USER_ID,
      title: 'Meditate 10 minutes',
      dueDate: daysAgo(0, 7).toISOString(),
      completed: true,
      completedAt: daysAgo(0, 7).toISOString(),
      createdAt: daysAgo(1).toISOString(),
      updatedAt: now,
    },
  ];

  const goals: DemoGoal[] = [
    {
      _id: 'goal-1',
      title: 'Run a half marathon',
      description: 'Build up to 21 km by race day.',
      milestones: [
        { _id: 'm-1-1', title: 'Run 5 km without stopping', completed: true },
        { _id: 'm-1-2', title: 'Complete a 10 km long run', completed: true },
        { _id: 'm-1-3', title: 'Finish 15 km training run', completed: false },
      ],
      status: 'in-progress',
      progress: 67,
      dueDate: daysAgo(-45).toISOString(),
      owner: USER_ID,
      createdAt: daysAgo(60).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'goal-2',
      title: 'Ship side project v1',
      description: 'Launch the first public version.',
      milestones: [
        { _id: 'm-2-1', title: 'Define the MVP scope', completed: true },
        { _id: 'm-2-2', title: 'Build core flow', completed: false },
        { _id: 'm-2-3', title: 'Write landing page copy', completed: false },
        { _id: 'm-2-4', title: 'Launch on Product Hunt', completed: false },
      ],
      status: 'in-progress',
      progress: 25,
      dueDate: daysAgo(-30).toISOString(),
      owner: USER_ID,
      createdAt: daysAgo(20).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'goal-3',
      title: 'Read 12 books this year',
      description: 'One book per month.',
      milestones: [
        { _id: 'm-3-1', title: 'Read 4 books (Q1)', completed: true },
        { _id: 'm-3-2', title: 'Read 4 books (Q2)', completed: true },
        { _id: 'm-3-3', title: 'Read 4 books (Q3)', completed: true },
        { _id: 'm-3-4', title: 'Read 4 books (Q4)', completed: false },
      ],
      status: 'in-progress',
      progress: 75,
      dueDate: daysAgo(-80).toISOString(),
      owner: USER_ID,
      createdAt: daysAgo(200).toISOString(),
      updatedAt: now,
    },
    {
      _id: 'goal-4',
      title: 'Learn Spanish basics',
      description: 'Hold a simple conversation.',
      milestones: [
        { _id: 'm-4-1', title: 'Finish 30 lessons', completed: false },
        { _id: 'm-4-2', title: 'Learn 500 core words', completed: false },
        { _id: 'm-4-3', title: 'Have a 10-minute conversation', completed: false },
      ],
      status: 'pending',
      progress: 0,
      dueDate: daysAgo(-120).toISOString(),
      owner: USER_ID,
      createdAt: daysAgo(5).toISOString(),
      updatedAt: now,
    },
  ];

  const notifications: DemoNotification[] = [
    {
      _id: 'notif-1',
      user: USER_ID,
      message: 'Achievement unlocked: Streak Star — 7 days in a row!',
      type: 'achievement',
      read: false,
      createdAt: daysAgo(0, new Date().getHours() - 2).toISOString(),
    },
    {
      _id: 'notif-2',
      user: USER_ID,
      message: 'Daily check-in: 3 tasks are still open for today.',
      type: 'reminder',
      read: false,
      createdAt: daysAgo(0, new Date().getHours() - 5).toISOString(),
    },
    {
      _id: 'notif-3',
      user: USER_ID,
      message: 'Goal "Run a half marathon" is 67% complete.',
      type: 'goal',
      read: true,
      createdAt: daysAgo(1).toISOString(),
    },
    {
      _id: 'notif-4',
      user: USER_ID,
      message: 'Milestone completed: "Complete a 10 km long run".',
      type: 'milestone',
      read: true,
      createdAt: daysAgo(2).toISOString(),
    },
    {
      _id: 'notif-5',
      user: USER_ID,
      message: 'Achievement unlocked: XP Rookie — 500 XP earned!',
      type: 'achievement',
      read: true,
      createdAt: daysAgo(3).toISOString(),
    },
    {
      _id: 'notif-6',
      user: USER_ID,
      message: 'Habit reminder: "Read 20 pages" is waiting for you today.',
      type: 'reminder',
      read: false,
      createdAt: daysAgo(3, 17).toISOString(),
    },
    {
      _id: 'notif-7',
      user: USER_ID,
      message: 'Goal "Ship side project v1" is 25% complete.',
      type: 'goal',
      read: true,
      createdAt: daysAgo(4).toISOString(),
    },
    {
      _id: 'notif-8',
      user: USER_ID,
      message: 'Milestone completed: "Read 4 books (Q2)".',
      type: 'milestone',
      read: true,
      createdAt: daysAgo(5).toISOString(),
    },
    {
      _id: 'notif-9',
      user: USER_ID,
      message: 'Achievement unlocked: First Step — your first goal completed!',
      type: 'achievement',
      read: true,
      createdAt: daysAgo(6).toISOString(),
    },
    {
      _id: 'notif-10',
      user: USER_ID,
      message: 'Weekly review: 27 completions last week. Keep the streak alive.',
      type: 'reminder',
      read: true,
      createdAt: daysAgo(7).toISOString(),
    },
  ];

  const initialXp = 1340;
  const habitCompletions = habits.reduce(
    (sum, habit) => sum + habit.completedDates.length,
    0,
  );
  const completedTasks = tasks.filter((task) => task.completed).length;
  const completedMilestones = goals.reduce(
    (sum, goal) => sum + goal.milestones.filter((m) => m.completed).length,
    0,
  );
  // Goals finished before this demo window are reflected in the stats so the
  // trophy cabinet starts with honest, earned badges.
  const completedGoals = 3;

  return {
    user: {
      id: USER_ID,
      _id: USER_ID,
      name: 'Alex Morgan',
      email: 'demo@skillforge.app',
      password: null,
      xp: initialXp,
      level: calculateLevel(initialXp),
      coins: coinsForXp(initialXp) + 5000,
      completedGoals,
      completedMilestones,
      completedActions: habitCompletions + completedTasks,
      streakFreezes: 0,
      xpBoosts: 0,
      currentStreak: 27,
      longestStreak: 41,
      lastActivityDate: daysAgo(0, new Date().getHours()).toISOString(),
      createdAt: daysAgo(212).toISOString(),
      profile: {
        headline: 'Building calmer, stronger habits — one day at a time.',
        bio: 'Product designer and early riser. I use Skill Forge to keep my training, reading, and deep-work streaks honest. Always up for a half-marathon bet.',
        location: 'Austin, TX',
        website: 'https://alexmorgan.dev/',
        timezone: 'America/Chicago',
        avatarAccent: 'violet',
        createdAt: daysAgo(212).toISOString(),
        updatedAt: daysAgo(12).toISOString(),
      },
      equipped: {
        theme: null,
        frame: null,
        title: null,
        backdrop: null,
        badgeTheme: null,
      },
      badges: [
        { title: 'First Step', achievedAt: daysAgo(180).toISOString() },
        { title: 'Streak Star', achievedAt: daysAgo(118).toISOString() },
        { title: 'Daily Hero', achievedAt: daysAgo(100).toISOString() },
        { title: 'XP Rookie', achievedAt: daysAgo(90).toISOString() },
        { title: 'Milestone Maker', achievedAt: daysAgo(9).toISOString() },
        { title: 'Consistency King', achievedAt: daysAgo(3).toISOString() },
      ],
    },
    ownedRewards: [],
    customRewards: [
      {
        _id: 'custom-1',
        name: 'Order from my favorite takeout spot',
        description: 'A guilt-free dinner after a strong week.',
        cost: 80,
        status: 'active',
        createdAt: daysAgo(4).toISOString(),
      },
      {
        _id: 'custom-2',
        name: 'Buy a new book',
        description: 'Pick something off the reading list.',
        cost: 120,
        status: 'active',
        createdAt: daysAgo(2).toISOString(),
      },
    ],
    habits,
    tasks,
    goals,
    notifications,
    preferences: {
      habitReminders: true,
      goalReminders: true,
      milestoneReminders: true,
      streakReminders: true,
      gamificationNotifications: true,
      weeklyReports: false,
    },
    activity: buildLoginHistory(),
    idCounter: 100,
  };
}

/** Single source of truth for a day's activity count in demo mode. */
export function getDayActivityCount(state: DemoState, key: string): number {
  let count = state.activity[key] ?? 0;

  for (const habit of state.habits) {
    const completed = habit.completedDates.some(
      (value) => dateKey(new Date(value)) === key,
    );
    if (completed) count += 1;
  }

  for (const task of state.tasks) {
    if (
      task.completed &&
      task.completedAt &&
      dateKey(new Date(task.completedAt)) === key
    ) {
      count += 1;
    }
  }

  return count;
}

/** Habit check-ins + completed tasks only — the "completions" shown in charts. */
export function getDayCompletionCount(state: DemoState, key: string): number {
  let count = 0;

  for (const habit of state.habits) {
    const completed = habit.completedDates.some(
      (value) => dateKey(new Date(value)) === key,
    );
    if (completed) count += 1;
  }

  for (const task of state.tasks) {
    if (
      task.completed &&
      task.completedAt &&
      dateKey(new Date(task.completedAt)) === key
    ) {
      count += 1;
    }
  }

  return count;
}

/** XP earned from habits and tasks on a given day (logins award no XP). */
export function getDayXpEarned(state: DemoState, key: string): number {
  let xp = 0;

  for (const habit of state.habits) {
    const completed = habit.completedDates.some(
      (value) => dateKey(new Date(value)) === key,
    );
    if (completed) xp += habit.xpReward ?? 10;
  }

  for (const task of state.tasks) {
    if (
      task.completed &&
      task.completedAt &&
      dateKey(new Date(task.completedAt)) === key
    ) {
      xp += 5;
    }
  }

  return xp;
}

export function buildWeeklyActivity(state: DemoState): Record<string, number> {
  const result: Record<string, number> = {};
  for (let i = 6; i >= 0; i--) {
    const key = dateKey(daysAgo(i));
    result[key] = getDayCompletionCount(state, key);
  }
  return result;
}

export function buildDashboardActivity(
  state: DemoState,
): Record<string, { count: number; xpEarned: number }> {
  const result: Record<string, { count: number; xpEarned: number }> = {};
  for (let i = 6; i >= 0; i--) {
    const key = dateKey(daysAgo(i));
    result[key] = {
      count: getDayCompletionCount(state, key),
      xpEarned: getDayXpEarned(state, key),
    };
  }
  return result;
}

export function buildHeatmap(state: DemoState): Array<{ _id: string; count: number }> {
  const keys = new Set<string>(Object.keys(state.activity));

  for (const habit of state.habits) {
    for (const completed of habit.completedDates) {
      keys.add(dateKey(new Date(completed)));
    }
  }
  for (const task of state.tasks) {
    if (task.completed && task.completedAt) {
      keys.add(dateKey(new Date(task.completedAt)));
    }
  }

  return Array.from(keys)
    .map((key) => ({ _id: key, count: getDayActivityCount(state, key) }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => a._id.localeCompare(b._id));
}

export function isHabitCompletedToday(habit: DemoHabit): boolean {
  const today = new Date().toDateString();
  return habit.completedDates.some((date) => new Date(date).toDateString() === today);
}

export function isTaskDueToday(task: DemoTask): boolean {
  return new Date(task.dueDate).toDateString() === new Date().toDateString();
}

export { todayKey, dateKey, daysAgo, USER_ID };
