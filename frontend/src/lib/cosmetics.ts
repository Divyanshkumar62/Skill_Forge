/** Shared cosmetic metadata used by the layout, reward shop and badge wall. */

export const REWARD_SLOT_LABELS: Record<string, string> = {
  theme: "Theme",
  frame: "Avatar frame",
  title: "Title",
  backdrop: "Backdrop",
  badgeTheme: "Medal wall",
};

/** Ring recipe applied around avatars when a frame cosmetic is equipped. */
export const FRAME_RING_CLASS: Record<string, string> = {
  "frame-spark": "sf-frame-spark",
  "frame-orbit": "sf-frame-orbit",
  "frame-prism": "sf-frame-prism",
  "frame-gold": "sf-frame-gold",
  "frame-pulse": "sf-frame-pulse",
};

export const FRAME_LABELS: Record<string, string> = {
  "frame-spark": "Spark Frame",
  "frame-orbit": "Orbit Frame",
  "frame-prism": "Prism Frame",
  "frame-gold": "Gilded Frame",
  "frame-pulse": "Pulse Frame",
};

export const THEME_SWATCH_CLASS: Record<string, string> = {
  "theme-tide": "bg-[#22a1c5]",
  "theme-ember": "bg-[#ea8a3c]",
  "theme-forest": "bg-[#34a870]",
  "theme-rose": "bg-[#db508c]",
  "theme-royal": "bg-[#d4a017]",
};

export const BACKDROP_LABELS: Record<string, string> = {
  "backdrop-blueprint": "Blueprint",
  "backdrop-dots": "Dot Grid",
  "backdrop-constellation": "Constellation",
  "backdrop-aurora": "Aurora",
  "backdrop-emberdrift": "Ember Drift",
};

export const BADGE_THEME_LABELS: Record<string, string> = {
  "badge-theme-gilded": "Gilded",
  "badge-theme-obsidian": "Obsidian",
};

export const TITLE_LABELS: Record<string, string> = {
  "title-forgemaster": "Forgemaster",
  "title-pathfinder": "Pathfinder",
  "title-relentless": "Relentless",
  "title-ascendant": "Ascendant",
  "title-legend": "Legend of Skill Forge",
};

/** Build CSS data-attribute props for the app shell from equipped slugs. */
export function getCosmeticAttributes(equipped?: {
  theme?: string | null;
  frame?: string | null;
  title?: string | null;
  backdrop?: string | null;
  badgeTheme?: string | null;
}) {
  return {
    "data-sf-theme": equipped?.theme ?? undefined,
    "data-sf-frame": equipped?.frame ?? undefined,
    "data-sf-backdrop": equipped?.backdrop ?? undefined,
    "data-sf-badge-theme": equipped?.badgeTheme ?? undefined,
  };
}
