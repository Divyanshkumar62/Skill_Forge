import {
  Award,
  CalendarCheck,
  Compass,
  Crown,
  Flag,
  Flame,
  Footprints,
  Gem,
  Medal,
  Rocket,
  ShieldCheck,
  Star,
  Swords,
  Target,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import type { BadgeVariant } from '../components/ui';

export type BadgeRarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
export type BadgeCategory = 'goals' | 'consistency' | 'mastery';

/** Icon artwork for every badge in BADGE_CATALOG (mirrored in demo + backend). */
export const BADGE_ICONS: Record<string, LucideIcon> = {
  'first-step': Footprints,
  'goal-getter': Target,
  'goal-master': Trophy,
  'milestone-maker': Flag,
  'path-builder': Compass,
  'streak-star': Flame,
  'daily-hero': CalendarCheck,
  unstoppable: Rocket,
  'consistency-king': Crown,
  'century-club': Gem,
  'xp-rookie': Zap,
  adept: ShieldCheck,
  'xp-champion': Medal,
  'forge-master': Swords,
  'xp-legend': Star,
};

export const getBadgeIcon = (id: string): LucideIcon => BADGE_ICONS[id] ?? Award;

export const RARITY_ORDER: Record<BadgeRarity, number> = {
  mythic: 5,
  legendary: 4,
  epic: 3,
  rare: 2,
  common: 1,
};

export const RARITY_LABEL: Record<BadgeRarity, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
  mythic: 'Mythic',
};

export const RARITY_BADGE_VARIANT: Record<BadgeRarity, BadgeVariant> = {
  common: 'rarity-common',
  rare: 'rarity-rare',
  epic: 'rarity-epic',
  legendary: 'rarity-legendary',
  mythic: 'rarity-mythic',
};

/** Medallion finish for earned badges, keyed by rarity. */
export const RARITY_MEDALLION: Record<BadgeRarity, string> = {
  common: 'border-rarity-common/45 bg-rarity-common/10 text-rarity-common',
  rare: 'border-rarity-rare/50 bg-rarity-rare/10 text-rarity-rare',
  epic: 'border-rarity-epic/55 bg-rarity-epic/10 text-rarity-epic',
  legendary: 'border-rarity-legendary/55 bg-rarity-legendary/10 text-rarity-legendary',
  mythic: 'border-rarity-mythic/55 bg-rarity-mythic/10 text-rarity-mythic',
};

/** Dimmed silhouette finish for locked badges. */
export const LOCKED_MEDALLION =
  'border-dashed border-border-strong bg-surface-2/60 text-muted-dim';

export const CATEGORY_LABEL: Record<BadgeCategory, string> = {
  goals: 'Goals',
  consistency: 'Consistency',
  mastery: 'Mastery',
};

export const CATEGORY_BLURB: Record<BadgeCategory, string> = {
  goals: 'Finishing goals and the milestones along the way.',
  consistency: 'Showing up for habits and tasks day after day.',
  mastery: 'Lifetime XP and the levels it unlocks.',
};
