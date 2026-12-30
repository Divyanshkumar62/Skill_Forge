import { create } from "zustand";
import {
  getBadgeCabinet,
  toFrontendBadges,
  type BadgeCabinet,
  type FrontendBadge,
} from "../../services/badges";
import { getMe } from "../../services/auth";
import { calculateLevel } from "../../lib/xp";

interface Streak {
  current: number;
  longest: number;
  lastUpdated: string;
}

interface GamificationState {
  xp: number;
  level: number;
  coins: number;
  streak: Streak;
  badges: FrontendBadge[];
  cabinet: BadgeCabinet | null;
  loading: boolean;
  badgesLoading: boolean;
  error: string | null;
  // Actions for updating gamification data
  setXp: (xp: number) => void;
  setLevel: (level: number) => void;
  setCoins: (coins: number) => void;
  setStreak: (streak: Streak) => void;
  loadBadgeData: () => Promise<void>;
  refresh: () => Promise<void>;
  addBadge: (badge: FrontendBadge) => void;
  clearError: () => void;
}

export const useGamification = create<GamificationState>((set, get) => ({
  xp: 0,
  level: 1,
  coins: 0,
  streak: { current: 0, longest: 0, lastUpdated: "" },
  badges: [],
  cabinet: null,
  loading: false,
  error: null,
  badgesLoading: false,

  setXp: (xp) => {
    const safeXp = Math.max(0, xp);
    const newLevel = calculateLevel(safeXp);
    set((state) => ({
      xp: safeXp,
      level: newLevel > state.level ? newLevel : state.level,
    }));
  },

  setLevel: (level) => set({ level }),

  setCoins: (coins) => set({ coins: Math.max(0, Math.floor(coins || 0)) }),

  setStreak: (streak) => set({ streak }),

  loadBadgeData: async () => {
    if (get().badgesLoading) return;
    set({ badgesLoading: true, error: null });
    try {
      const cabinet = await getBadgeCabinet();
      set((state) => ({
        cabinet,
        badges: toFrontendBadges(cabinet),
        // Keep local progression synced with the cabinet's authoritative stats.
        xp: cabinet.stats.xp,
        level: cabinet.stats.level,
        streak: {
          current: cabinet.stats.currentStreak,
          longest: cabinet.stats.longestStreak,
          lastUpdated: state.streak.lastUpdated || new Date().toISOString(),
        },
        badgesLoading: false,
      }));
    } catch (error) {
      set({
        error: "Failed to load badges",
        badgesLoading: false,
      });
    }
  },

  refresh: async () => {
    set({ loading: true });
    try {
      const me = await getMe();
      set({
        xp: me.xp,
        level: me.level,
        coins: me.coins ?? 0,
        streak: {
          current: me.currentStreak ?? 0,
          longest: me.longestStreak ?? 0,
          lastUpdated: me.lastActivityDate || new Date().toISOString(),
        },
      });
      await get().loadBadgeData();
    } catch (error) {
      set({ error: "Failed to refresh progress" });
    } finally {
      set({ loading: false });
    }
  },

  addBadge: (badge) => {
    set((state) => ({
      badges: [...state.badges, badge],
    }));
  },

  clearError: () => set({ error: null }),
}));
