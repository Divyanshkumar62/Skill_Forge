/**
 * Shared level curve. Mirrors backend `calculateLevel` in xp.service.ts so
 * lifetime XP, level and progress read the same in the API, demo and UI.
 */
export const LEVEL_THRESHOLDS = [0, 500, 1000, 2000, 3500, 5500, 8000] as const;
export const MAX_LEVEL = LEVEL_THRESHOLDS.length;

export const COINS_PER_XP = 5;

export function calculateLevel(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  let level = 1;
  for (let index = 0; index < LEVEL_THRESHOLDS.length; index += 1) {
    if (safeXp >= LEVEL_THRESHOLDS[index]) level = index + 1;
  }
  return level;
}

export interface LevelProgress {
  level: number;
  isMaxLevel: boolean;
  currentLevelXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpForLevel: number;
  pct: number;
  remainingXp: number;
}

export function getLevelProgress(xp: number): LevelProgress {
  const safeXp = Math.max(0, Math.floor(xp || 0));
  const level = calculateLevel(safeXp);
  const isMaxLevel = level >= MAX_LEVEL;
  const currentLevelXp = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const nextLevelXp = isMaxLevel ? null : LEVEL_THRESHOLDS[level] ?? null;
  const xpForLevel = nextLevelXp === null ? 1 : Math.max(1, nextLevelXp - currentLevelXp);
  const xpIntoLevel = isMaxLevel
    ? Math.max(0, safeXp - currentLevelXp)
    : Math.min(xpForLevel, Math.max(0, safeXp - currentLevelXp));
  const pct = isMaxLevel ? 100 : Math.min(100, Math.max(0, (xpIntoLevel / xpForLevel) * 100));
  const remainingXp = nextLevelXp === null ? 0 : Math.max(0, nextLevelXp - safeXp);

  return {
    level,
    isMaxLevel,
    currentLevelXp,
    nextLevelXp,
    xpIntoLevel,
    xpForLevel,
    pct,
    remainingXp,
  };
}

export const coinsForXp = (xp: number): number =>
  xp > 0 ? Math.floor(xp / COINS_PER_XP) : 0;
