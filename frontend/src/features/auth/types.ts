import type { UserProfile } from "../../lib/profile";

export interface EquippedCosmetics {
  theme: string | null;
  frame: string | null;
  title: string | null;
  backdrop: string | null;
  badgeTheme: string | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  coins?: number;
  currentStreak?: number;
  longestStreak?: number;
  streakFreezes?: number;
  xpBoosts?: number;
  lastActivityDate?: string;
  equipped?: Partial<EquippedCosmetics>;
  badges?: Array<{
    title: string;
    achievedAt: Date;
  }>;
  profile?: UserProfile | null;
  profileComplete?: boolean;
  joinedAt?: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}
