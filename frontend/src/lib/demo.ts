import { AxiosError, AxiosHeaders, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import {
  buildDashboardActivity,
  buildHeatmap,
  buildWeeklyActivity,
  createDemoState,
  DEMO_BADGE_CATALOG,
  DEMO_REWARD_CATALOG,
  isHabitCompletedToday,
  isTaskDueToday,
  todayKey,
  USER_ID,
  type DemoState,
} from './demoData';
import { calculateLevel, coinsForXp, getLevelProgress } from './xp';
import {
  PROFILE_NAME_PATTERN,
  STRONG_PASSWORD_PATTERN,
  isAvatarAccent,
  isProfileTimezone,
  normalizeWebsiteInput,
} from './profile';

/**
 * Demo fixtures only ever run on the local dev server. Gating on DEV keeps a
 * stray VITE_DEMO_MODE=true in a gitignored `.env` from leaking fixtures or the
 * demo indicator into production builds.
 */
export const isDemoMode =
  import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true';

const state: DemoState = createDemoState();

const LATENCY_MS = 160;
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function cloneData<T>(data: T): T {
  if (data === undefined || data === null || typeof data !== 'object') return data;
  return JSON.parse(JSON.stringify(data)) as T;
}

function ok<T>(config: InternalAxiosRequestConfig, data: T, status = 200): AxiosResponse<T> {
  return {
    data: cloneData(data),
    status,
    statusText: 'OK',
    headers: new AxiosHeaders(),
    config,
  };
}

function fail(config: InternalAxiosRequestConfig, status: number, message: string): never {
  const response: AxiosResponse = {
    data: { message },
    status,
    statusText: 'Error',
    headers: new AxiosHeaders(),
    config,
  };
  throw new AxiosError(message, 'ERR_BAD_REQUEST', config, undefined, response);
}

interface DemoBody {
  title?: string;
  description?: string;
  frequency?: DemoState['habits'][number]['frequency'];
  daysOfWeek?: number[];
  xpReward?: number;
  dueDate?: string;
  goalId?: string;
  habitId?: string;
  completed?: boolean;
  name?: string;
  email?: string;
  milestones?: DemoState['goals'][number]['milestones'];
  [key: string]: unknown;
}

function parseBody(config: InternalAxiosRequestConfig): DemoBody {
  if (!config.data) return {};
  if (typeof config.data === 'string') {
    try {
      return JSON.parse(config.data) as DemoBody;
    } catch {
      return {};
    }
  }
  return config.data as DemoBody;
}

function normalizePath(url: string | undefined): string {
  let path = (url || '').replace(/^https?:\/\/[^/]+/, '');
  path = path.replace(/^\/api(?=\/)/, '');
  path = path.split('?')[0];
  return path.replace(/\/+$/, '') || '/';
}

const nowIso = () => new Date().toISOString();
const nextId = (prefix: string) => `${prefix}-${++state.idCounter}`;

const MAX_NOTIFICATIONS = 10;

function recordActivity(amount = 1) {
  const key = todayKey();
  state.activity[key] = (state.activity[key] ?? 0) + amount;
}

function sortAndTrimNotifications() {
  state.notifications.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  if (state.notifications.length > MAX_NOTIFICATIONS) {
    state.notifications.splice(MAX_NOTIFICATIONS);
  }
}

function pushNotification(
  message: string,
  type: DemoState['notifications'][number]['type'],
  preference?: string,
) {
  if (preference && state.preferences[preference] === false) return null;
  const notification: DemoState['notifications'][number] = {
    _id: nextId('notif'),
    user: USER_ID,
    message,
    type,
    read: false,
    createdAt: nowIso(),
  };
  state.notifications.unshift(notification);
  sortAndTrimNotifications();
  return notification;
}

/** Mirror backend awardXP + awardCompletionXP (boost consumption, coins). */
function awardDemoXp(baseXp: number) {
  let awarded = baseXp;
  let boosted = false;
  if (state.user.xpBoosts > 0) {
    state.user.xpBoosts -= 1;
    awarded = baseXp * 2;
    boosted = true;
  }
  state.user.xp += awarded;
  state.user.coins += coinsForXp(awarded);
  state.user.level = calculateLevel(state.user.xp);
  state.user.lastActivityDate = nowIso();
  return { awarded, boosted };
}

function demoPublicUser() {
  return {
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
    profile: state.user.profile,
    profileComplete: Boolean(state.user.profile?.createdAt),
    equipped: { ...state.user.equipped },
    badges: state.user.badges,
  };
}

function demoBadgeStats() {
  return {
    completedGoals: state.user.completedGoals,
    completedMilestones: state.user.completedMilestones,
    completedActions: state.user.completedActions,
    xp: state.user.xp,
    longestStreak: state.user.longestStreak,
    currentStreak: state.user.currentStreak,
    level: state.user.level,
  };
}

/** Mirror backend checkAndAwardBadges: award newly reached badges + notify. */
function syncDemoBadges() {
  const stats = demoBadgeStats();
  const existing = new Set(state.user.badges.map((badge) => badge.title));
  for (const badge of DEMO_BADGE_CATALOG) {
    if (existing.has(badge.name)) continue;
    if (stats[badge.metric] < badge.target) continue;
    state.user.badges.push({ title: badge.name, achievedAt: nowIso() });
    existing.add(badge.name);
    pushNotification(
      `Achievement unlocked: ${badge.name} — ${badge.description}`,
      'achievement',
      'gamificationNotifications',
    );
  }
}

function buildDemoBadgeCabinet() {
  syncDemoBadges();
  const stats = demoBadgeStats();
  const earnedAtByTitle = new Map<string, string>();
  for (const badge of state.user.badges) {
    earnedAtByTitle.set(badge.title, badge.achievedAt);
  }

  const catalog = DEMO_BADGE_CATALOG.map((badge) => {
    const unlockedAt = earnedAtByTitle.get(badge.name);
    const earned = Boolean(unlockedAt);
    const raw = stats[badge.metric] || 0;
    const current = Math.min(raw, badge.target);
    const pct = Math.min(100, Math.round((current / badge.target) * 100));
    return {
      id: badge.id,
      name: badge.name,
      description: badge.description,
      requirement: badge.requirement,
      category: badge.category,
      rarity: badge.rarity,
      earned,
      ...(unlockedAt ? { unlockedAt } : {}),
      progress: { current, raw, target: badge.target, pct },
    };
  });

  const earned = catalog
    .filter((badge) => badge.earned)
    .sort(
      (a, b) =>
        new Date(b.unlockedAt || 0).getTime() -
        new Date(a.unlockedAt || 0).getTime(),
    )
    .map((badge) => ({
      id: badge.id,
      name: badge.name,
      description: badge.description,
      rarity: badge.rarity,
      category: badge.category,
      unlockedAt: badge.unlockedAt || nowIso(),
    }));

  return {
    earned,
    catalog,
    stats,
    totalEarned: earned.length,
    total: catalog.length,
  };
}

function buildDemoShop() {
  const ownedBySlug = new Map(
    state.ownedRewards.map((item) => [item.slug, item]),
  );

  const catalog = DEMO_REWARD_CATALOG.map((item) => {
    const ownedItem =
      item.kind === 'cosmetic' ? ownedBySlug.get(item.slug) : undefined;
    const equipped =
      item.kind === 'cosmetic' && item.slot
        ? state.user.equipped[item.slot] === item.slug
        : false;
    return {
      ...item,
      owned: Boolean(ownedItem),
      equipped,
      affordable: state.user.coins >= item.price,
      repeatable: item.kind === 'perk',
      acquiredAt: ownedItem?.acquiredAt ?? null,
    };
  });

  const inventory = state.ownedRewards
    .map((item) => ({
      rewardId: item.rewardId,
      slug: item.slug,
      name: item.name,
      kind: item.kind,
      slot: item.slot,
      tier: item.tier,
      effect: item.effect ?? null,
      acquiredAt: item.acquiredAt,
      equipped: state.user.equipped[item.slot] === item.slug,
    }))
    .sort(
      (a, b) =>
        new Date(b.acquiredAt).getTime() - new Date(a.acquiredAt).getTime(),
    );

  const customRewards = [...state.customRewards]
    .map((item) => ({
      _id: item._id,
      name: item.name,
      description: item.description ?? '',
      cost: item.cost,
      status: item.status,
      createdAt: item.createdAt,
      redeemedAt: item.redeemedAt ?? null,
    }))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

  return {
    balance: {
      coins: state.user.coins,
      streakFreezes: state.user.streakFreezes,
      xpBoosts: state.user.xpBoosts,
    },
    catalog,
    inventory,
    customRewards,
    equipped: { ...state.user.equipped },
  };
}

function findDemoReward(rewardId: string) {
  return DEMO_REWARD_CATALOG.find(
    (item) => item._id === rewardId || item.slug === rewardId,
  );
}

function claimDemoReward(config: InternalAxiosRequestConfig, rewardId: string) {
  const reward = findDemoReward(rewardId);
  if (!reward) fail(config, 404, 'Reward not found');
  if (state.user.coins < reward!.price) {
    fail(
      config,
      400,
      `Not enough Forge Coins. You have ${state.user.coins}, but need ${reward!.price}.`,
    );
  }

  if (reward!.kind === 'cosmetic') {
    if (state.ownedRewards.some((item) => item.slug === reward!.slug)) {
      fail(config, 400, 'You already own this reward');
    }
    state.user.coins -= reward!.price;
    const owned = {
      rewardId: reward!._id,
      slug: reward!.slug,
      name: reward!.name,
      kind: 'cosmetic' as const,
      slot: reward!.slot!,
      tier: reward!.tier,
      ...(reward!.effect ? { effect: reward!.effect } : {}),
      acquiredAt: nowIso(),
    };
    state.ownedRewards.push(owned);
    pushNotification(
      `Reward unlocked: ${reward!.name} — now in your inventory.`,
      'achievement',
      'gamificationNotifications',
    );
  } else {
    state.user.coins -= reward!.price;
    const quantity = reward!.perkQuantity || 1;
    if (reward!.perkType === 'streak-freeze') {
      state.user.streakFreezes = Math.min(
        10,
        state.user.streakFreezes + quantity,
      );
    } else {
      state.user.xpBoosts += quantity;
    }
    pushNotification(
      `Reward claimed: ${reward!.name} — ${quantity} use${quantity === 1 ? '' : 's'} added to your perks.`,
      'achievement',
      'gamificationNotifications',
    );
  }

  return ok(config, {
    message:
      reward!.kind === 'perk'
        ? `${reward!.name} added to your perks`
        : `${reward!.name} is now yours`,
    shop: buildDemoShop(),
  });
}

function equipDemoReward(
  config: InternalAxiosRequestConfig,
  rewardId: string,
  equip: boolean,
) {
  const reward = findDemoReward(rewardId);
  if (!reward || reward.kind !== 'cosmetic' || !reward.slot) {
    fail(config, 400, 'Only owned cosmetics can be equipped');
  }
  const owned = state.ownedRewards.find((item) => item.slug === reward!.slug);
  if (!owned) fail(config, 400, 'You do not own this reward');

  state.user.equipped[reward!.slot!] = equip ? reward!.slug : null;
  return ok(config, {
    message: `${reward!.name} ${equip ? 'equipped' : 'unequipped'}`,
    shop: buildDemoShop(),
  });
}

function sanitizeDemoCustomReward(body: DemoBody) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const description =
    typeof body.description === 'string' ? body.description.trim() : '';
  const cost = Math.floor(Number(body.cost));
  return { name, description, cost };
}

function createDemoCustomReward(
  config: InternalAxiosRequestConfig,
  body: DemoBody,
) {
  const { name, description, cost } = sanitizeDemoCustomReward(body);
  if (!name) fail(config, 400, 'Reward name is required');
  if (name.length > 80) fail(config, 400, 'Reward name must be 80 characters or fewer');
  if (!Number.isFinite(cost) || cost < 1) {
    fail(config, 400, 'Cost must be at least 1 Forge Coin');
  }
  if (cost > 1_000_000) {
    fail(config, 400, 'Cost cannot exceed 1,000,000 Forge Coins');
  }
  state.customRewards.push({
    _id: nextId('custom'),
    name,
    description: description.slice(0, 240),
    cost,
    status: 'active',
    createdAt: nowIso(),
  });
  return ok(
    config,
    { message: 'Real-life reward created', shop: buildDemoShop() },
    201,
  );
}

function updateDemoCustomReward(
  config: InternalAxiosRequestConfig,
  customId: string,
  body: DemoBody,
) {
  const existing = state.customRewards.find((item) => item._id === customId);
  if (!existing) fail(config, 404, 'Custom reward not found');
  if (existing!.status === 'redeemed') {
    fail(config, 400, 'Redeemed rewards can no longer be edited');
  }
  const { name, description, cost } = sanitizeDemoCustomReward(body);
  if (!name) fail(config, 400, 'Reward name is required');
  if (name.length > 80) fail(config, 400, 'Reward name must be 80 characters or fewer');
  if (!Number.isFinite(cost) || cost < 1) {
    fail(config, 400, 'Cost must be at least 1 Forge Coin');
  }
  if (cost > 1_000_000) {
    fail(config, 400, 'Cost cannot exceed 1,000,000 Forge Coins');
  }
  existing!.name = name;
  existing!.description = description.slice(0, 240);
  existing!.cost = cost;
  return ok(config, {
    message: 'Real-life reward updated',
    shop: buildDemoShop(),
  });
}

function deleteDemoCustomReward(
  config: InternalAxiosRequestConfig,
  customId: string,
) {
  const index = state.customRewards.findIndex((item) => item._id === customId);
  if (index === -1) fail(config, 404, 'Custom reward not found');
  state.customRewards.splice(index, 1);
  return ok(config, {
    message: 'Real-life reward deleted',
    shop: buildDemoShop(),
  });
}

function redeemDemoCustomReward(
  config: InternalAxiosRequestConfig,
  customId: string,
) {
  const existing = state.customRewards.find((item) => item._id === customId);
  if (!existing) fail(config, 404, 'Custom reward not found');
  if (existing!.status === 'redeemed') fail(config, 400, 'Reward already redeemed');
  if (state.user.coins < existing!.cost) {
    fail(
      config,
      400,
      `Not enough Forge Coins. You have ${state.user.coins}, but need ${existing!.cost}.`,
    );
  }
  state.user.coins -= existing!.cost;
  existing!.status = 'redeemed';
  existing!.redeemedAt = nowIso();
  pushNotification(
    `Real-life reward redeemed: ${existing!.name}. Enjoy it — you earned it.`,
    'achievement',
    'gamificationNotifications',
  );
  return ok(config, {
    message: `${existing!.name} redeemed`,
    shop: buildDemoShop(),
  });
}

function recomputeGoal(goal: DemoState['goals'][number]) {
  const total = goal.milestones.length;
  if (total > 0) {
    const done = goal.milestones.filter((m) => m.completed).length;
    goal.progress = Math.round((done / total) * 100);
    goal.status = done === total ? 'completed' : done > 0 ? 'in-progress' : 'pending';
  } else {
    // Milestone-free goals derive their progress from linked tasks.
    const linked = state.tasks.filter((task) => task.goal === goal._id);
    const done = linked.filter((task) => task.completed).length;
    goal.progress = linked.length > 0 ? Math.round((done / linked.length) * 100) : 0;
    goal.status =
      linked.length > 0 && done === linked.length
        ? 'completed'
        : done > 0
          ? 'in-progress'
          : 'pending';
  }
  goal.updatedAt = nowIso();
}

function syncGoalForTask(goalId?: string) {
  if (!goalId) return;
  const goal = state.goals.find((g) => g._id === goalId);
  if (goal) recomputeGoal(goal);
}

function buildDashboardData() {
  const habits = state.habits;
  const tasks = state.tasks;
  const goals = state.goals;
  const todayTasks = tasks.filter((t) => isTaskDueToday(t));
  return {
    user: {
      xp: state.user.xp,
      level: state.user.level,
      currentStreak: state.user.currentStreak,
      longestStreak: state.user.longestStreak,
      badges: state.user.badges,
      completedGoals: goals.filter((g) => g.status === 'completed').length,
      completedMilestones: goals.reduce(
        (sum, g) => sum + g.milestones.filter((m) => m.completed).length,
        0,
      ),
    },
    summary: {
      activeHabits: habits.length,
      pendingTasks: todayTasks.filter((t) => !t.completed).length,
      completedTasks: todayTasks.filter((t) => t.completed).length,
      totalHabitsStreak: habits.reduce((sum, h) => sum + h.streakCount, 0),
      activeGoals: goals.filter((g) => g.status !== 'completed').length,
      completedGoals: goals.filter((g) => g.status === 'completed').length,
    },
    habits: habits.map((h) => ({
      _id: h._id,
      title: h.title,
      streakCount: h.streakCount,
      xpReward: h.xpReward,
      frequency: h.frequency,
      completedToday: isHabitCompletedToday(h),
    })),
    todayTasks: todayTasks.map((t) => ({
      _id: t._id,
      title: t.title,
      completed: t.completed,
      completedAt: t.completedAt,
      dueDate: t.dueDate,
    })),
    goals: goals.map((g) => ({
      _id: g._id,
      title: g.title,
      status: g.status,
      progress: g.progress,
      dueDate: g.dueDate,
    })),
    weeklyActivity: buildDashboardActivity(state),
  };
}

export async function demoAdapter(
  config: InternalAxiosRequestConfig,
): Promise<AxiosResponse> {
  if (LATENCY_MS > 0) await delay(LATENCY_MS);

  const method = (config.method || 'get').toUpperCase();
  const path = normalizePath(config.url);
  const body = parseBody(config);
  const segments = path.split('/').filter(Boolean);
  const resource = segments[0];
  const id = segments[1];

  /* ---------------- Auth ---------------- */
  if (resource === 'auth' && method === 'POST' && id === 'login') {
    if (
      state.user.password &&
      body.email === state.user.email &&
      body.password !== state.user.password
    ) {
      fail(config, 403, 'Invalid Credentials!');
    }
    recordActivity();
    state.user.lastActivityDate = nowIso();
    return ok(config, {
      ...demoPublicUser(),
      email: body.email || state.user.email,
      token: 'demo-token',
    });
  }
  if (resource === 'auth' && method === 'POST' && id === 'register') {
    return ok(
      config,
      {
        ...demoPublicUser(),
        name: body.name || state.user.name,
        email: body.email || state.user.email,
        xp: 0,
        level: 1,
        coins: 0,
        currentStreak: 0,
        longestStreak: 0,
        badges: [],
        profile: {
          headline: '',
          bio: '',
          location: '',
          website: '',
          timezone: 'UTC',
          avatarAccent: 'violet',
          createdAt: null,
          updatedAt: null,
        },
        profileComplete: false,
        joinedAt: nowIso(),
        token: 'demo-token',
      },
      201,
    );
  }
  if (resource === 'auth' && method === 'GET' && id === 'me') {
    return ok(config, demoPublicUser());
  }
  if (resource === 'auth' && method === 'PUT' && id === 'profile') {
    const name = String(body.name ?? '').trim();
    const headline = String(body.headline ?? '').trim();
    const bio = String(body.bio ?? '').trim();
    const location = String(body.location ?? '').trim();
    const website = normalizeWebsiteInput(String(body.website ?? ''));
    const timezone = String(body.timezone ?? '');
    const avatarAccent = String(body.avatarAccent ?? '');

    if (name.length < 2 || name.length > 60) {
      fail(config, 400, 'Name must be 2–60 characters long');
    }
    if (!PROFILE_NAME_PATTERN.test(name)) {
      fail(
        config,
        400,
        'Name can only contain letters, spaces, apostrophes, hyphens, and periods',
      );
    }
    if (headline.length > 80) {
      fail(config, 400, 'Headline must be 80 characters or fewer');
    }
    if (bio.length > 400) {
      fail(config, 400, 'Bio must be 400 characters or fewer');
    }
    if (location.length > 80) {
      fail(config, 400, 'Location must be 80 characters or fewer');
    }
    if (website === null) {
      fail(config, 400, 'Website must be a valid URL, like https://example.com');
    }
    if (!isProfileTimezone(timezone)) {
      fail(config, 400, 'Choose a valid timezone');
    }
    if (!isAvatarAccent(avatarAccent)) {
      fail(config, 400, 'Choose a valid avatar color');
    }

    const now = nowIso();
    state.user.name = name;
    state.user.profile = {
      headline,
      bio,
      location,
      website: website ?? '',
      timezone,
      avatarAccent,
      createdAt: state.user.profile?.createdAt ?? now,
      updatedAt: now,
    };
    return ok(config, demoPublicUser());
  }
  if (resource === 'auth' && method === 'PUT' && id === 'password') {
    const currentPassword = String(body.currentPassword ?? '');
    const newPassword = String(body.newPassword ?? '');
    if (!currentPassword) {
      fail(config, 400, 'Current password is required');
    }
    if (state.user.password && currentPassword !== state.user.password) {
      fail(config, 400, 'Current password is incorrect');
    }
    if (newPassword.length < 8) {
      fail(config, 400, 'Password must be at least 8 characters long');
    }
    if (newPassword.length > 128) {
      fail(config, 400, 'Password must be less than 128 characters');
    }
    if (!STRONG_PASSWORD_PATTERN.test(newPassword)) {
      fail(
        config,
        400,
        'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character',
      );
    }
    if (newPassword === currentPassword) {
      fail(
        config,
        400,
        'New password must be different from your current password',
      );
    }
    state.user.password = newPassword;
    return ok(config, { message: 'Password updated successfully' });
  }

  /* ---------------- Badges ---------------- */
  if (resource === 'badges' && method === 'GET' && segments.length === 1) {
    return ok(config, buildDemoBadgeCabinet());
  }

  /* ---------------- Rewards ---------------- */
  if (resource === 'rewards') {
    const rewardAction = segments[2];
    if (method === 'GET' && segments.length === 1) {
      return ok(config, buildDemoShop());
    }
    if (method === 'GET' && id === 'custom' && segments.length === 2) {
      return ok(config, buildDemoShop());
    }
    if (method === 'GET' && id === 'claimable') {
      const shop = buildDemoShop();
      return ok(config, {
        rewards: shop.catalog.filter(
          (item) => item.affordable && (item.kind === 'perk' || !item.owned),
        ),
      });
    }
    if (method === 'POST' && id === 'claim' && segments.length === 3) {
      return claimDemoReward(config, rewardAction);
    }
    if (method === 'POST' && id === 'custom' && segments.length === 2) {
      return createDemoCustomReward(config, body);
    }
    if (method === 'PUT' && id === 'custom' && segments.length === 3) {
      return updateDemoCustomReward(config, rewardAction, body);
    }
    if (method === 'DELETE' && id === 'custom' && segments.length === 3) {
      return deleteDemoCustomReward(config, rewardAction);
    }
    if (
      method === 'POST' &&
      id === 'custom' &&
      segments.length === 4 &&
      segments[3] === 'redeem'
    ) {
      return redeemDemoCustomReward(config, rewardAction);
    }
    if (method === 'POST' && segments.length === 3 && id !== 'claim') {
      if (rewardAction === 'claim') {
        return claimDemoReward(config, id);
      }
      if (rewardAction === 'equip') {
        return equipDemoReward(config, id, true);
      }
      if (rewardAction === 'unequip') {
        return equipDemoReward(config, id, false);
      }
    }
  }

  /* ---------------- Dashboard ---------------- */
  if (resource === 'dashboard' && method === 'GET' && id === 'data') {
    return ok(config, buildDashboardData());
  }

  /* ---------------- Habits ---------------- */
  if (resource === 'habits') {
    if (method === 'GET' && segments.length === 2 && id === 'streak') {
      // handled below by 3-segment route; unreachable guard
    }
    if (method === 'GET' && segments.length === 1) {
      return ok(config, state.habits);
    }
    if (method === 'GET' && segments.length === 3 && segments[2] === 'streak') {
      const habit = state.habits.find((h) => h._id === id);
      if (!habit) fail(config, 404, 'Habit not found');
      return ok(config, { streakCount: habit!.streakCount, lastCompletedDate: habit!.lastCompletedDate });
    }
    if (method === 'POST' && segments.length === 1) {
      const habit = {
        _id: nextId('habit'),
        title: body.title || 'Untitled habit',
        description: body.description || '',
        frequency: body.frequency || 'daily',
        daysOfWeek: body.daysOfWeek || [],
        user: USER_ID,
        completedDates: [],
        streakCount: 0,
        xpReward: body.xpReward ?? 10,
        pinned: false,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      state.habits.push(habit);
      recordActivity();
      return ok(config, habit, 201);
    }
    if (method === 'POST' && segments.length === 3 && segments[2] === 'complete') {
      const habit = state.habits.find((h) => h._id === id);
      if (!habit) fail(config, 404, 'Habit not found');
      if (isHabitCompletedToday(habit!)) fail(config, 400, 'Habit already completed today');
      habit!.completedDates.push(nowIso());
      habit!.streakCount += 1;
      habit!.lastCompletedDate = nowIso();
      habit!.updatedAt = nowIso();
      state.user.completedActions += 1;
      awardDemoXp(habit!.xpReward ?? 10);
      return ok(config, habit);
    }
    if (method === 'PUT' && segments.length === 2) {
      const habit = state.habits.find((h) => h._id === id);
      if (!habit) fail(config, 404, 'Habit not found');
      Object.assign(habit!, body, { updatedAt: nowIso() });
      return ok(config, habit);
    }
    if (method === 'DELETE' && segments.length === 2) {
      const index = state.habits.findIndex((h) => h._id === id);
      if (index === -1) fail(config, 404, 'Habit not found');
      state.habits.splice(index, 1);
      return ok(config, { message: 'Habit deleted' });
    }
  }

  /* ---------------- Daily tasks ---------------- */
  if (resource === 'daily-tasks') {
    if (method === 'GET' && segments.length === 1) {
      return ok(config, state.tasks);
    }
    if (method === 'GET' && segments.length === 2 && id === 'today') {
      return ok(config, state.tasks.filter((t) => isTaskDueToday(t)));
    }
    if (method === 'POST' && segments.length === 1) {
      const task = {
        _id: nextId('task'),
        user: USER_ID,
        goal: body.goalId || undefined,
        habit: body.habitId || undefined,
        title: body.title || 'Untitled task',
        description: body.description,
        dueDate: body.dueDate || nowIso(),
        completed: false,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      state.tasks.push(task);
      syncGoalForTask(task.goal);
      return ok(config, task, 201);
    }
    if (method === 'POST' && segments.length === 3 && id === 'complete') {
      const taskId = segments[2];
      const task = state.tasks.find((t) => t._id === taskId);
      if (!task) fail(config, 404, 'Task not found');
      if (task!.completed) fail(config, 400, 'Task is already completed');
      task!.completed = true;
      task!.completedAt = nowIso();
      task!.updatedAt = nowIso();
      state.user.completedActions += 1;
      awardDemoXp(5);
      syncGoalForTask(task!.goal);
      return ok(config, task);
    }
    if (method === 'PUT' && segments.length === 2) {
      const task = state.tasks.find((t) => t._id === id);
      if (!task) fail(config, 404, 'Task not found');
      const wasCompleted = task!.completed;
      const { completed, ...rest } = body;
      Object.assign(task!, rest, { updatedAt: nowIso() });
      if (completed === true) {
        task!.completed = true;
        task!.completedAt = task!.completedAt || nowIso();
        if (!wasCompleted) {
          state.user.completedActions += 1;
          awardDemoXp(5);
        }
      } else if (completed === false) {
        task!.completed = false;
        delete task!.completedAt;
      }
      syncGoalForTask(task!.goal);
      return ok(config, task);
    }
    if (method === 'DELETE' && segments.length === 2) {
      const index = state.tasks.findIndex((t) => t._id === id);
      if (index === -1) fail(config, 404, 'Task not found');
      const [removed] = state.tasks.splice(index, 1);
      syncGoalForTask(removed?.goal);
      return ok(config, { message: 'Task deleted' });
    }
  }

  /* ---------------- Goals ---------------- */
  if (resource === 'goals') {
    if (method === 'GET' && segments.length === 1) {
      return ok(config, state.goals);
    }
    if (method === 'POST' && segments.length === 1) {
      const goal = {
        _id: nextId('goal'),
        title: body.title || 'Untitled goal',
        description: body.description || '',
        milestones: body.milestones || [],
        status: 'pending' as const,
        progress: 0,
        dueDate: body.dueDate,
        owner: USER_ID,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      if (goal.milestones.length > 0) recomputeGoal(goal);
      state.goals.push(goal);
      recordActivity();
      return ok(config, goal, 201);
    }
    if (method === 'PATCH' && segments.length === 3 && id === 'complete') {
      const goalId = segments[2];
      const goal = state.goals.find((g) => g._id === goalId);
      if (!goal) fail(config, 404, 'Goal not found');
      if (goal!.status === 'completed') {
        fail(config, 400, 'Goal is already completed');
      }
      goal!.status = 'completed';
      goal!.progress = 100;
      goal!.updatedAt = nowIso();
      state.user.completedGoals += 1;
      recordActivity();
      awardDemoXp(100);
      if (goal!.dueDate && new Date(goal!.dueDate) > new Date()) {
        awardDemoXp(10);
      }
      if (goal!.milestones.length > 5) {
        awardDemoXp(30);
      }
      return ok(config, goal);
    }
    if (method === 'PUT' && segments.length === 2) {
      const goal = state.goals.find((g) => g._id === id);
      if (!goal) fail(config, 404, 'Goal not found');
      Object.assign(goal!, body, { updatedAt: nowIso() });
      recomputeGoal(goal!);
      return ok(config, goal);
    }
    if (method === 'DELETE' && segments.length === 2) {
      const index = state.goals.findIndex((g) => g._id === id);
      if (index === -1) fail(config, 404, 'Goal not found');
      state.goals.splice(index, 1);
      return ok(config, { message: 'Goal deleted' });
    }
  }

  /* ---------------- Milestones ---------------- */
  if (resource === 'milestones') {
    const goal = state.goals.find((g) => g._id === id);
    if (!goal) fail(config, 404, 'Goal not found');

    if (method === 'POST' && segments.length === 2) {
      const milestone = {
        _id: nextId('m'),
        title: body.title || 'Untitled milestone',
        description: body.description,
        completed: false,
      };
      goal!.milestones.push(milestone);
      recomputeGoal(goal!);
      return ok(config, milestone, 201);
    }
    const milestoneId = segments[2];
    const milestone = goal!.milestones.find((m) => m._id === milestoneId);
    if (!milestone) fail(config, 404, 'Milestone not found');

    if (method === 'PATCH' && segments.length === 3) {
      if (milestone!.completed) {
        fail(config, 400, 'Milestone already completed');
      }
      milestone!.completed = true;
      recomputeGoal(goal!);
      recordActivity();
      state.user.completedMilestones += 1;
      awardDemoXp(20);
      pushNotification(
        `Milestone completed: "${milestone!.title}".`,
        'milestone',
        'milestoneReminders',
      );
      return ok(config, milestone);
    }
    if (method === 'PUT' && segments.length === 3) {
      Object.assign(milestone!, body);
      recomputeGoal(goal!);
      return ok(config, milestone);
    }
    if (method === 'DELETE' && segments.length === 3) {
      goal!.milestones = goal!.milestones.filter((m) => m._id !== milestoneId);
      recomputeGoal(goal!);
      return ok(config, { message: 'Milestone deleted' });
    }
  }

  /* ---------------- Notifications ---------------- */
  if (resource === 'notifications') {
    if (method === 'GET' && segments.length === 2 && id === 'preferences') {
      return ok(config, state.preferences);
    }
    if (method === 'PUT' && segments.length === 2 && id === 'preferences') {
      state.preferences = { ...state.preferences, ...(body as Record<string, boolean>) };
      return ok(config, state.preferences);
    }
    if (method === 'GET' && segments.length === 1) {
      sortAndTrimNotifications();
      return ok(config, state.notifications);
    }
    if (method === 'PATCH' && segments.length === 3 && segments[2] === 'read') {
      const notification = state.notifications.find((n) => n._id === id);
      if (!notification) fail(config, 404, 'Notification not found');
      notification!.read = true;
      return ok(config, notification);
    }
    if (method === 'DELETE' && segments.length === 2) {
      const index = state.notifications.findIndex((n) => n._id === id);
      if (index === -1) fail(config, 404, 'Notification not found');
      state.notifications.splice(index, 1);
      return ok(config, { message: 'Notification deleted' });
    }
  }

  /* ---------------- Analytics ---------------- */
  if (resource === 'analytics' && method === 'GET') {
    if (id === 'weekly-activity') return ok(config, buildWeeklyActivity(state));
    if (id === 'heatmap') return ok(config, buildHeatmap(state));
    if (id === 'xp-summary') {
      return ok(config, {
        xp: state.user.xp,
        level: state.user.level,
        coins: state.user.coins,
        nextLevelXp: getLevelProgress(state.user.xp).nextLevelXp,
      });
    }
  }

  fail(config, 404, `Demo API: no handler for ${method} ${path}`);
}
