import { create } from "zustand";

export interface HeatmapDay {
  _id: string;
  count: number;
}

interface XpSummary {
  current: number;
  total: number;
  level: number;
}

interface AnalyticsState {
  weeklyActivity: Record<string, number>;
  xpSummary: XpSummary | null;
  heatmapData: HeatmapDay[];
  loading: boolean;
  error: string | null;
  heatmapLoading: boolean;
  heatmapError: string | null;
  fetchWeeklyActivity: () => Promise<void>;
  fetchXpSummary: () => Promise<void>;
  fetchHeatmapData: () => Promise<void>;
}

export const useAnalytics = create<AnalyticsState>((set) => ({
  weeklyActivity: {},
  xpSummary: null,
  heatmapData: [],
  loading: false,
  error: null,
  heatmapLoading: false,
  heatmapError: null,

  fetchWeeklyActivity: async () => {
    set({ loading: true, error: null });
    try {
      const response = await import("../../services/analytics").then(m => m.getWeeklyActivity());
      set({ weeklyActivity: response.data, loading: false });
    } catch {
      set({ error: "Failed to fetch weekly activity", loading: false });
    }
  },

  fetchXpSummary: async () => {
    set({ loading: true, error: null });
    try {
      const response = await import("../../services/analytics").then(m => m.getXpSummary());
      set({ xpSummary: response.data, loading: false });
    } catch {
      set({ error: "Failed to fetch XP summary", loading: false });
    }
  },

  fetchHeatmapData: async () => {
    set({ heatmapLoading: true, heatmapError: null });
    try {
      const response = await import("../../services/analytics").then(m => m.getHeatmapData());
      const raw: unknown = response.data;
      const heatmapData: HeatmapDay[] = (Array.isArray(raw) ? raw : [])
        .map((entry: { _id?: unknown; count?: unknown } | null) => ({
          _id: String(entry?._id ?? ""),
          count: Number(entry?.count) || 0,
        }))
        .filter((entry) => entry._id.length > 0);
      set({ heatmapData, heatmapLoading: false });
    } catch {
      set({ heatmapError: "Failed to load your activity heatmap.", heatmapLoading: false });
    }
  }
}));
