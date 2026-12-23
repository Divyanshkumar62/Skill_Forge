import api from "../lib/api";
import type { AvatarAccent, UserProfile } from "../lib/profile";

export interface MeResponse {
  id: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  coins: number;
  currentStreak: number;
  longestStreak: number;
  streakFreezes: number;
  xpBoosts: number;
  lastActivityDate?: string;
  joinedAt?: string | null;
  profile?: UserProfile | null;
  profileComplete?: boolean;
  equipped?: {
    theme: string | null;
    frame: string | null;
    title: string | null;
    backdrop: string | null;
    badgeTheme: string | null;
  };
  badges: Array<{ title: string; achievedAt: string }>;
}

export interface UpdateProfileRequest {
  name: string;
  headline: string;
  bio: string;
  location: string;
  website: string;
  timezone: string;
  avatarAccent: AvatarAccent;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

/** Fresh profile stats — used to sync XP, level, coins and loadout after actions. */
export const getMe = async (): Promise<MeResponse> => {
  const response = await api.get<MeResponse>("/auth/me");
  return response.data;
};

/** Create or update the signed-in user's profile details. */
export const updateProfile = async (
  data: UpdateProfileRequest,
): Promise<MeResponse> => {
  const response = await api.put<MeResponse>("/auth/profile", data);
  return response.data;
};

/** Change password after verifying the current one on the server. */
export const changePassword = async (
  data: ChangePasswordRequest,
): Promise<{ message: string }> => {
  const response = await api.put<{ message: string }>("/auth/password", data);
  return response.data;
};
