import { isDemoMode } from './demo';
import { createDemoState } from './demoData';
import { useAuth } from '../features/auth/store';
import { useGamification } from '../features/gamification/store';

/**
 * In demo mode, make sure the app boots with a signed-in demo user so the
 * protected pages render without a backend. No-op in the real API path.
 */
export function ensureDemoSession(): void {
  if (!isDemoMode) return;

  const state = createDemoState();
  const auth = useAuth.getState();

  const profile = state.user.profile ? { ...state.user.profile } : null;
  const profileComplete = Boolean(profile?.createdAt);

  if (!auth.user || auth.token !== 'demo-token') {
    auth.login({
      token: 'demo-token',
      user: {
        id: state.user.id,
        name: state.user.name,
        email: state.user.email,
        xp: state.user.xp,
        level: state.user.level,
        coins: state.user.coins,
        currentStreak: state.user.currentStreak,
        longestStreak: state.user.longestStreak,
        streakFreezes: state.user.streakFreezes,
        xpBoosts: state.user.xpBoosts,
        lastActivityDate: state.user.lastActivityDate,
        joinedAt: state.user.createdAt,
        profile,
        profileComplete,
        equipped: { ...state.user.equipped },
        badges: state.user.badges.map((badge) => ({
          title: badge.title,
          achievedAt: new Date(badge.achievedAt),
        })),
      },
    });
  } else if (auth.user.profile === undefined) {
    // Upgrade sessions persisted before profiles existed.
    auth.updateUser({
      joinedAt: auth.user.joinedAt ?? state.user.createdAt,
      profile,
      profileComplete,
      equipped: auth.user.equipped ?? { ...state.user.equipped },
    });
  }

  const gamification = useGamification.getState();
  gamification.setXp(state.user.xp);
  gamification.setLevel(state.user.level);
  gamification.setCoins(state.user.coins);
  gamification.setStreak({
    current: state.user.currentStreak,
    longest: state.user.longestStreak,
    lastUpdated: state.user.lastActivityDate,
  });
  void gamification.loadBadgeData();
}
