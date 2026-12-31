import API from "../../lib/api";

export const getWeeklyActivity = () => API.get("/analytics/weekly-activity");
export const getXpSummary = () => API.get("/analytics/xp-summary");
export const getHeatmapData = () => API.get("/analytics/heatmap");
