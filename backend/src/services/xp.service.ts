import User from "../models/user.model";
import { createNotification } from "../utils/notify";

export const calculateLevel = (xp: number): number => {
  if (xp >= 8000) return 7;
  if (xp >= 5500) return 6;
  if (xp >= 3500) return 5;
  if (xp >= 2000) return 4;
  if (xp >= 1000) return 3;
  if (xp >= 500) return 2;
  return 1;
};

/**
 * Forge Coins are the spendable reward currency. They are earned alongside
 * lifetime XP (1 coin per 5 XP) so spending coins never lowers your level.
 */
export const coinsForXp = (xp: number): number =>
  xp > 0 ? Math.floor(xp / 5) : 0;

export const awardXP = async (
  userId: string,
  xpToAdd: number
): Promise<void> => {
  try {
    const user = await User.findById(userId);

    if (!user) {
      console.error(`User not found with ID: ${userId}`);
      return;
    }

    const delta = Number.isFinite(xpToAdd) ? Math.trunc(xpToAdd) : 0;
    const previousLevel = user.level || 1;

    // Add lifetime XP (never below zero)
    user.xp = Math.max(0, (user.xp || 0) + delta);

    // Positive XP also mints Forge Coins
    if (delta > 0) {
      const earnedCoins = coinsForXp(delta);
      if (earnedCoins > 0) {
        user.coins = (user.coins || 0) + earnedCoins;
      }
    }

    // Determine new level based on XP
    const newLevel = calculateLevel(user.xp);

    // Check if level changed
    if (newLevel > previousLevel) {
      user.level = newLevel;

      await createNotification(
        user._id.toString(),
        `Congratulations! You've reached Level ${newLevel}! Keep up the great work!`,
        "milestone",
        "gamificationNotifications"
      );
    }

    await user.save();
  } catch (error) {
    console.error("Error awarding XP:", error);
  }
};

export interface CompletionXpResult {
  xpAwarded: number;
  boosted: boolean;
  remainingBoosts: number;
}

/**
 * Award XP for completing a habit or a task. Tracks completed actions for
 * badges and consumes an active Double XP Boost if the user owns one.
 */
export const awardCompletionXP = async (
  userId: string,
  baseXp: number
): Promise<CompletionXpResult> => {
  try {
    const user = await User.findById(userId);
    if (!user) {
      console.error(`User not found with ID: ${userId}`);
      return { xpAwarded: 0, boosted: false, remainingBoosts: 0 };
    }

    user.completedActions = (user.completedActions || 0) + 1;

    let xpAwarded = baseXp;
    let boosted = false;

    if ((user.xpBoosts || 0) > 0) {
      user.xpBoosts -= 1;
      xpAwarded = baseXp * 2;
      boosted = true;
    }

    const remainingBoosts = user.xpBoosts || 0;
    await user.save();
    await awardXP(userId, xpAwarded);

    return { xpAwarded, boosted, remainingBoosts };
  } catch (error) {
    console.error("Error awarding completion XP:", error);
    return { xpAwarded: 0, boosted: false, remainingBoosts: 0 };
  }
};
