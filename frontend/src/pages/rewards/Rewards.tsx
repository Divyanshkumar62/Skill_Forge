import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CircleCheck,
  Coins,
  Crown,
  Flame,
  Frame,
  Gift,
  LayoutGrid,
  Lock,
  Gem,
  Medal,
  Orbit,
  Palette,
  Pencil,
  Plus,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Tag,
  Trash2,
  Trees,
  Waves,
  X,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  Badge,
  Button,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Skeleton,
  Textarea,
  type BadgeVariant,
} from '../../components/ui';
import { useGamification } from '../../features/gamification/store';
import { useNotifications } from '../../features/notifications/store';
import { useRewards } from '../../features/rewards/store';
import type {
  CustomReward,
  RewardCatalogItem,
  RewardSlot,
  RewardTier,
} from '../../features/rewards/types';
import { toast } from '../../lib/toast';
import { cn } from '../../lib/cn';

type KindFilter = 'all' | 'cosmetic' | 'perk';

const KIND_OPTIONS: Array<{ value: KindFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'cosmetic', label: 'Cosmetics' },
  { value: 'perk', label: 'Perks' },
];

const TIER_LABEL: Record<RewardTier, string> = {
  common: 'Common',
  rare: 'Rare',
  epic: 'Epic',
  legendary: 'Legendary',
  mythic: 'Mythic',
};

const TIER_BADGE: Record<RewardTier, BadgeVariant> = {
  common: 'rarity-common',
  rare: 'rarity-rare',
  epic: 'rarity-epic',
  legendary: 'rarity-legendary',
  mythic: 'rarity-mythic',
};

const TIER_TILE: Record<RewardTier, string> = {
  common: 'bg-surface-3 text-foreground-secondary',
  rare: 'bg-secondary/15 text-secondary-bright',
  epic: 'bg-accent/15 text-accent-bright',
  legendary: 'bg-gold/15 text-gold',
  mythic: 'bg-tertiary/15 text-tertiary-bright',
};

const REWARD_ICONS: Record<string, LucideIcon> = {
  frame: Frame,
  orbit: Orbit,
  prism: Gem,
  pulse: Activity,
  grid: LayoutGrid,
  dots: LayoutGrid,
  waves: Waves,
  palette: Palette,
  flame: Flame,
  snowflake: Snowflake,
  tag: Tag,
  medal: Medal,
  zap: Zap,
  trees: Trees,
  stars: Sparkles,
  crown: Crown,
};

const SLOT_LABEL: Record<RewardSlot, string> = {
  theme: 'Theme',
  frame: 'Avatar frame',
  title: 'Title',
  backdrop: 'Backdrop',
  badgeTheme: 'Medal wall',
};

const SLOT_ICON: Record<RewardSlot, LucideIcon> = {
  theme: Palette,
  frame: Frame,
  title: Tag,
  backdrop: LayoutGrid,
  badgeTheme: Medal,
};

const LOADOUT_SLOTS: RewardSlot[] = [
  'theme',
  'frame',
  'title',
  'backdrop',
  'badgeTheme',
];

const PERK_LABEL: Record<string, string> = {
  'streak-freeze': 'Streak Freeze',
  'xp-boost': 'Double XP Boost',
};

interface CustomFormState {
  name: string;
  description: string;
  cost: string;
}

const EMPTY_CUSTOM_FORM: CustomFormState = {
  name: '',
  description: '',
  cost: '',
};

const segmentedButton = (active: boolean) =>
  cn(
    'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70',
    active
      ? 'bg-accent/15 text-accent-bright'
      : 'text-muted hover:bg-surface-3 hover:text-foreground',
  );

function rewardIcon(icon: string): LucideIcon {
  return REWARD_ICONS[icon] ?? Gift;
}

function BalanceChange({ coins, cost }: { coins: number; cost: number }) {
  const after = Math.max(0, coins - cost);
  return (
    <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-2/60 px-4 py-3 text-sm">
      <span className="inline-flex items-center gap-1.5 text-muted">
        <Coins className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
        Forge Coins
      </span>
      <span className="inline-flex items-center gap-2 font-semibold tabular-nums">
        <span className="text-foreground-secondary">
          {coins.toLocaleString()}
        </span>
        <ArrowRight className="h-3.5 w-3.5 text-muted-dim" aria-hidden="true" />
        <span className="text-foreground">{after.toLocaleString()}</span>
      </span>
    </div>
  );
}

export default function Rewards() {
  const fallbackCoins = useGamification((state) => state.coins);
  const {
    shop,
    loading,
    error,
    pendingAction,
    fetchShop,
    claimReward,
    equipReward,
    unequipReward,
    createCustomReward,
    updateCustomReward,
    deleteCustomReward,
    redeemCustomReward,
  } = useRewards();

  const [kindFilter, setKindFilter] = useState<KindFilter>('all');

  // Shop purchase confirm
  const [purchaseTarget, setPurchaseTarget] = useState<RewardCatalogItem | null>(
    null,
  );
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  // Custom real-life reward modals
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [editingCustom, setEditingCustom] = useState<CustomReward | null>(null);
  const [customForm, setCustomForm] =
    useState<CustomFormState>(EMPTY_CUSTOM_FORM);
  const [customErrors, setCustomErrors] = useState<{
    name?: string;
    cost?: string;
  }>({});
  const [customFormError, setCustomFormError] = useState<string | null>(null);
  const [redeemTarget, setRedeemTarget] = useState<CustomReward | null>(null);
  const [redeemError, setRedeemError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CustomReward | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    void fetchShop();
  }, [fetchShop]);

  const coins = shop?.balance.coins ?? fallbackCoins;
  const streakFreezes = shop?.balance.streakFreezes ?? 0;
  const xpBoosts = shop?.balance.xpBoosts ?? 0;

  const catalog = shop?.catalog ?? [];
  const customRewards = shop?.customRewards ?? [];

  const kindCounts = useMemo(
    () => ({
      all: catalog.length,
      cosmetic: catalog.filter((item) => item.kind === 'cosmetic').length,
      perk: catalog.filter((item) => item.kind === 'perk').length,
    }),
    [catalog],
  );

  const visibleCatalog = useMemo(
    () =>
      catalog.filter(
        (item) => kindFilter === 'all' || item.kind === kindFilter,
      ),
    [catalog, kindFilter],
  );

  const equippedBySlot = useMemo(() => {
    const map: Partial<Record<RewardSlot, RewardCatalogItem>> = {};
    for (const slot of LOADOUT_SLOTS) {
      const item = catalog.find(
        (entry) =>
          entry.kind === 'cosmetic' && entry.slot === slot && entry.equipped,
      );
      if (item) map[slot] = item;
    }
    return map;
  }, [catalog]);

  const equippedCount = Object.keys(equippedBySlot).length;

  const refreshNotifications = () => {
    void useNotifications.getState().fetchNotifications();
  };

  /* ---------------- Shop actions ---------------- */

  const openPurchase = (reward: RewardCatalogItem) => {
    setPurchaseError(null);
    setPurchaseTarget(reward);
  };

  const confirmPurchase = async () => {
    if (!purchaseTarget) return;
    setPurchaseError(null);
    const result = await claimReward(purchaseTarget._id);
    if (result.ok) {
      const isPerk = purchaseTarget.kind === 'perk';
      toast.success(
        isPerk ? 'Perk added' : 'Reward unlocked',
        result.message ??
          (isPerk
            ? `${purchaseTarget.name} is ready to use.`
            : `${purchaseTarget.name} is now in your locker.`),
      );
      setPurchaseTarget(null);
      refreshNotifications();
    } else {
      setPurchaseError(result.error ?? "Couldn't complete this purchase.");
    }
  };

  const handleEquip = async (reward: RewardCatalogItem) => {
    const result = await equipReward(reward._id);
    if (result.ok) {
      toast.success('Equipped', `${reward.name} is now live across your workspace.`);
    } else {
      toast.error("Couldn't equip reward", result.error);
    }
  };

  const handleUnequip = async (reward: RewardCatalogItem) => {
    const result = await unequipReward(reward._id);
    if (result.ok) {
      toast.success('Unequipped', `${reward.name} is back in your locker.`);
    } else {
      toast.error("Couldn't unequip reward", result.error);
    }
  };

  /* ---------------- Real-life reward actions ---------------- */

  const openCreateCustom = () => {
    setEditingCustom(null);
    setCustomForm(EMPTY_CUSTOM_FORM);
    setCustomErrors({});
    setCustomFormError(null);
    setCustomModalOpen(true);
  };

  const openEditCustom = (item: CustomReward) => {
    setEditingCustom(item);
    setCustomForm({
      name: item.name,
      description: item.description ?? '',
      cost: String(item.cost),
    });
    setCustomErrors({});
    setCustomFormError(null);
    setCustomModalOpen(true);
  };

  const closeCustomModal = () => {
    if (pendingAction) return;
    setCustomModalOpen(false);
    setEditingCustom(null);
    setCustomErrors({});
    setCustomFormError(null);
  };

  const submitCustom = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string; cost?: string } = {};
    const name = customForm.name.trim();
    const cost = Number(customForm.cost);

    if (!name) nextErrors.name = 'Give this reward a name.';
    else if (name.length > 80)
      nextErrors.name = 'Keep the name to 80 characters or fewer.';

    if (!customForm.cost.trim() || !Number.isFinite(cost) || !Number.isInteger(cost) || cost < 1) {
      nextErrors.cost = 'Enter a whole number of at least 1 coin.';
    } else if (cost > 1_000_000) {
      nextErrors.cost = 'Keep the cost at 1,000,000 coins or fewer.';
    }

    setCustomErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setCustomFormError(null);
    const payload = {
      name,
      description: customForm.description.trim(),
      cost,
    };
    const result = editingCustom
      ? await updateCustomReward(editingCustom._id, payload)
      : await createCustomReward(payload);

    if (result.ok) {
      toast.success(
        editingCustom ? 'Real-life reward updated' : 'Real-life reward created',
        editingCustom
          ? `"${name}" was saved.`
          : `"${name}" costs ${cost.toLocaleString()} coins.`,
      );
      setCustomModalOpen(false);
      setEditingCustom(null);
    } else {
      setCustomFormError(result.error ?? "Couldn't save this reward.");
    }
  };

  const confirmRedeem = async () => {
    if (!redeemTarget) return;
    setRedeemError(null);
    const target = redeemTarget;
    const result = await redeemCustomReward(target._id);
    if (result.ok) {
      toast.success(
        'Reward redeemed',
        `"${target.name}" is yours. Go enjoy it — you earned it.`,
      );
      setRedeemTarget(null);
      refreshNotifications();
    } else {
      setRedeemError(result.error ?? "Couldn't redeem this reward.");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleteError(null);
    const target = deleteTarget;
    const result = await deleteCustomReward(target._id);
    if (result.ok) {
      toast.success('Real-life reward deleted', `"${target.name}" was removed.`);
      setDeleteTarget(null);
    } else {
      setDeleteError(result.error ?? "Couldn't delete this reward.");
    }
  };

  const showSkeleton = !shop && loading;
  const customSaving = editingCustom
    ? pendingAction === `custom:update:${editingCustom._id}`
    : pendingAction === 'custom:create';

  return (
    <DashboardLayout>
      <PageHeader
        title="Reward shop"
        description="Spend Forge Coins on cosmetics, perks, and real-life rewards. You earn 1 coin for every 5 XP."
      />

      <div className="space-y-6">
        {error && !shop && !loading && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            <span className="flex items-start gap-2.5">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              {error}
            </span>
            <Button variant="secondary" size="sm" onClick={() => void fetchShop()}>
              Try again
            </Button>
          </div>
        )}

        {showSkeleton ? (
          <div className="space-y-6">
            <div className="sf-card rounded-xl border border-border bg-surface p-5 shadow-card">
              <div className="flex items-center gap-4">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <div className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-7 w-28" />
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
              {[0, 1, 2, 3, 4, 5].map((item) => (
                <div
                  key={item}
                  className="sf-card rounded-xl border border-border bg-surface p-5 shadow-card"
                >
                  <Skeleton className="h-10 w-10 rounded-lg" />
                  <Skeleton className="mt-4 h-4 w-1/2" />
                  <Skeleton className="mt-2 h-3 w-full" />
                  <Skeleton className="mt-1.5 h-3 w-2/3" />
                  <Skeleton className="mt-6 h-9 w-full" />
                </div>
              ))}
            </div>
          </div>
        ) : shop ? (
          <>
            {/* Wallet + active perks */}
            <section
              aria-label="Your wallet"
              className="sf-card rounded-xl border border-border bg-surface p-4 shadow-card sm:p-5"
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold/15 text-gold"
                    aria-hidden="true"
                  >
                    <Coins className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
                      Forge Coins
                    </p>
                    <p className="font-display text-3xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
                      {coins.toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2/60 px-3 py-1.5 text-xs text-muted">
                    <Snowflake
                      className="h-3.5 w-3.5 text-secondary"
                      aria-hidden="true"
                    />
                    Streak Freezes
                    <span className="font-semibold tabular-nums text-foreground">
                      {streakFreezes}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface-2/60 px-3 py-1.5 text-xs text-muted">
                    <Zap
                      className="h-3.5 w-3.5 text-accent-bright"
                      aria-hidden="true"
                    />
                    XP Boosts
                    <span className="font-semibold tabular-nums text-foreground">
                      {xpBoosts}
                    </span>
                  </span>
                </div>
              </div>
            </section>

            {/* Equipped cosmetics */}
            <section
              aria-label="Equipped cosmetics"
              className="sf-card rounded-xl border border-border bg-surface p-4 shadow-card sm:p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2 font-display text-base font-semibold leading-tight text-foreground">
                  <Sparkles
                    className="h-4 w-4 text-accent-bright"
                    aria-hidden="true"
                  />
                  Equipped
                </h2>
                <span className="text-xs text-muted">
                  {equippedCount} of {LOADOUT_SLOTS.length} slots
                </span>
              </div>

              <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                {LOADOUT_SLOTS.map((slot) => {
                  const item = equippedBySlot[slot];
                  const Icon = SLOT_ICON[slot];
                  const busy =
                    item != null &&
                    (pendingAction === `equip:${item._id}` ||
                      pendingAction === `unequip:${item._id}`);
                  return (
                    <div
                      key={slot}
                      className={cn(
                        'flex min-w-0 items-center gap-2.5 rounded-lg border px-3 py-2.5 transition-colors duration-150',
                        item
                          ? 'border-accent/40 bg-accent/[0.06]'
                          : 'border-dashed border-border-strong bg-surface-2/30',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          item ? 'text-accent-bright' : 'text-muted-dim',
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
                          {SLOT_LABEL[slot]}
                        </p>
                        <p
                          className={cn(
                            'truncate text-sm font-medium',
                            item ? 'text-foreground' : 'text-muted-dim',
                          )}
                          title={item?.name}
                        >
                          {item ? item.name : 'Empty'}
                        </p>
                      </div>
                      {item && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 shrink-0 text-muted hover:text-foreground"
                          onClick={() => void handleUnequip(item)}
                          loading={busy}
                          aria-label={`Unequip ${item.name}`}
                          title="Unequip"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Catalog */}
            <section aria-label="Reward catalog" className="space-y-4">
              <div className="sf-sweep flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="font-display text-base font-semibold leading-tight text-foreground">
                  Shop
                </h2>
                <div
                  role="group"
                  aria-label="Filter catalog by kind"
                  className="inline-flex w-fit shrink-0 items-center gap-1 rounded-lg border border-border bg-surface-2 p-1"
                >
                  {KIND_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      aria-pressed={kindFilter === option.value}
                      onClick={() => setKindFilter(option.value)}
                      className={segmentedButton(kindFilter === option.value)}
                    >
                      {option.label}
                      <span
                        className={cn(
                          'text-2xs tabular-nums',
                          kindFilter === option.value
                            ? 'text-accent-bright/80'
                            : 'text-muted-dim',
                        )}
                      >
                        {kindCounts[option.value]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {visibleCatalog.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                  {visibleCatalog.map((reward) => {
                    const Icon = rewardIcon(reward.icon);
                    const isPerk = reward.kind === 'perk';
                    const shortfall = Math.max(0, reward.price - coins);
                    const pendingKeyClaim = `claim:${reward._id}`;
                    const pendingKeyEquip = `equip:${reward._id}`;
                    const pendingKeyUnequip = `unequip:${reward._id}`;
                    const isBusy =
                      pendingAction === pendingKeyClaim ||
                      pendingAction === pendingKeyEquip ||
                      pendingAction === pendingKeyUnequip;
                    const ownedPerkCount = isPerk
                      ? reward.perkType === 'streak-freeze'
                        ? streakFreezes
                        : xpBoosts
                      : 0;
                    const canBuy = coins >= reward.price;

                    return (
                      <article
                        key={reward._id}
                        className={cn(
                          'flex flex-col rounded-xl border bg-surface p-5 shadow-card transition-colors duration-150 hover:border-border-strong',
                          reward.equipped
                            ? 'border-accent/50'
                            : 'border-border',
                        )}
                        aria-label={`${reward.name} — ${TIER_LABEL[reward.tier]} ${
                          isPerk ? 'perk' : SLOT_LABEL[reward.slot ?? 'theme']
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <span
                            className={cn(
                              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                              TIER_TILE[reward.tier],
                            )}
                            aria-hidden="true"
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {reward.equipped && (
                              <Badge variant="accent" className="gap-1">
                                <CircleCheck className="h-3 w-3" aria-hidden="true" />
                                Equipped
                              </Badge>
                            )}
                            {!reward.equipped && reward.owned && (
                              <Badge variant="success" className="gap-1">
                                <CircleCheck className="h-3 w-3" aria-hidden="true" />
                                Owned
                              </Badge>
                            )}
                            <Badge variant={TIER_BADGE[reward.tier]}>
                              {TIER_LABEL[reward.tier]}
                            </Badge>
                          </div>
                        </div>

                        <div className="mt-4 flex-1">
                          <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
                            {isPerk
                              ? 'Perk'
                              : SLOT_LABEL[reward.slot ?? 'theme']}
                          </p>
                          <h3 className="mt-1 font-display text-base font-semibold leading-tight text-foreground">
                            {reward.name}
                          </h3>
                          <p className="mt-1.5 text-sm leading-relaxed text-muted">
                            {reward.description}
                          </p>
                          {isPerk && ownedPerkCount > 0 && (
                            <p className="mt-2 text-xs text-muted-dim">
                              You have {ownedPerkCount}.
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 text-sm font-semibold tabular-nums text-foreground">
                              <Coins
                                className="h-3.5 w-3.5 text-gold"
                                aria-hidden="true"
                              />
                              {reward.price.toLocaleString()}
                              <span className="text-2xs font-medium text-muted">
                                coins
                              </span>
                            </p>
                            {!canBuy && !reward.owned && (
                              <p className="mt-0.5 text-2xs text-muted-dim">
                                +{shortfall.toLocaleString()} coins needed
                              </p>
                            )}
                          </div>

                          {!isPerk && reward.equipped ? (
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => void handleUnequip(reward)}
                              loading={pendingAction === pendingKeyUnequip}
                              disabled={isBusy && pendingAction !== pendingKeyUnequip}
                            >
                              Unequip
                            </Button>
                          ) : !isPerk && reward.owned ? (
                            <Button
                              size="sm"
                              onClick={() => void handleEquip(reward)}
                              loading={pendingAction === pendingKeyEquip}
                              disabled={isBusy && pendingAction !== pendingKeyEquip}
                            >
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              Equip
                            </Button>
                          ) : canBuy ? (
                            <Button
                              size="sm"
                              onClick={() => openPurchase(reward)}
                              disabled={isBusy}
                            >
                              <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                              {isPerk && ownedPerkCount > 0 ? 'Buy again' : 'Buy'}
                            </Button>
                          ) : (
                            <Button variant="secondary" size="sm" disabled>
                              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                              {isPerk && ownedPerkCount > 0
                                ? `Need ${shortfall.toLocaleString()} more`
                                : 'Locked'}
                            </Button>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <EmptyState
                  icon={ShoppingBag}
                  title="No rewards in this filter"
                  description="Try another kind of reward to see the rest of the shop."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setKindFilter('all')}
                    >
                      Show all rewards
                    </Button>
                  }
                />
              )}
            </section>

            {/* Real-life rewards */}
            <section aria-label="Real-life rewards" className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-display text-lg font-semibold tracking-tight text-foreground">
                    Real-life rewards
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    Add your own rewards, then redeem them with Forge Coins.
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={openCreateCustom}
                  className="w-fit shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  New real-life reward
                </Button>
              </div>

              {customRewards.length > 0 ? (
                <ul className="sf-sweep divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface shadow-card">
                  {customRewards.map((item) => {
                    const redeemed = item.status === 'redeemed';
                    const canAfford = coins >= item.cost;
                    const redeeming = pendingAction === `custom:redeem:${item._id}`;
                    const deleting = pendingAction === `custom:delete:${item._id}`;
                    const updating = pendingAction === `custom:update:${item._id}`;
                    const shortfall = Math.max(0, item.cost - coins);

                    return (
                      <li
                        key={item._id}
                        className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <span
                            className={cn(
                              'flex h-10 w-10 shrink-0 items-center justify-center rounded-lg',
                              redeemed
                                ? 'bg-success/10 text-success'
                                : 'bg-gold/15 text-gold',
                            )}
                            aria-hidden="true"
                          >
                            {redeemed ? (
                              <CircleCheck className="h-5 w-5" />
                            ) : (
                              <Gift className="h-5 w-5" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-semibold leading-snug text-foreground">
                                {item.name}
                              </h3>
                              {redeemed && (
                                <Badge variant="success" className="gap-1">
                                  <CircleCheck className="h-3 w-3" aria-hidden="true" />
                                  Redeemed
                                </Badge>
                              )}
                            </div>
                            {item.description && (
                              <p className="mt-1 text-sm leading-relaxed text-muted">
                                {item.description}
                              </p>
                            )}
                            <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-2xs text-muted-dim">
                              <span className="inline-flex items-center gap-1 font-semibold tabular-nums text-foreground-secondary">
                                <Coins
                                  className="h-3 w-3 text-gold"
                                  aria-hidden="true"
                                />
                                {item.cost.toLocaleString()} coins
                              </span>
                              {!redeemed && !canAfford && (
                                <span className="text-muted">
                                  · {shortfall.toLocaleString()} coins short
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:justify-end">
                          {!redeemed && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setRedeemError(null);
                                setRedeemTarget(item);
                              }}
                              disabled={!canAfford || deleting || updating}
                              title={
                                canAfford
                                  ? `Redeem for ${item.cost.toLocaleString()} coins`
                                  : `Need ${shortfall.toLocaleString()} more coins`
                              }
                            >
                              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
                              Redeem
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => openEditCustom(item)}
                            disabled={redeemed || deleting || redeeming}
                            aria-label={`Edit ${item.name}`}
                            title={
                              redeemed
                                ? 'Redeemed rewards can no longer be edited'
                                : 'Edit reward'
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted hover:bg-danger/10 hover:text-danger"
                            onClick={() => {
                              setDeleteError(null);
                              setDeleteTarget(item);
                            }}
                            disabled={deleting}
                            loading={deleting}
                            aria-label={`Delete ${item.name}`}
                            title="Delete reward"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <EmptyState
                  icon={Gift}
                  title="No real-life rewards yet"
                  description="Add something you'd look forward to, then redeem it with the coins you earn."
                  action={
                    <Button size="sm" onClick={openCreateCustom}>
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      Create your first reward
                    </Button>
                  }
                />
              )}
            </section>
          </>
        ) : null}
      </div>

      {/* Purchase confirmation */}
      <Modal
        open={Boolean(purchaseTarget)}
        onClose={() => {
          if (pendingAction === `claim:${purchaseTarget?._id}`) return;
          setPurchaseTarget(null);
          setPurchaseError(null);
        }}
        size="sm"
        title={purchaseTarget ? `Buy ${purchaseTarget.name}` : 'Confirm purchase'}
        description={
          purchaseTarget
            ? `Spend ${purchaseTarget.price.toLocaleString()} Forge Coins to ${
                purchaseTarget.kind === 'perk' ? 'add this perk' : 'unlock this cosmetic'
              }.`
            : undefined
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setPurchaseTarget(null);
                setPurchaseError(null);
              }}
              disabled={Boolean(
                purchaseTarget &&
                  pendingAction === `claim:${purchaseTarget._id}`,
              )}
            >
              Cancel
            </Button>
            <Button
              onClick={() => void confirmPurchase()}
              loading={Boolean(
                purchaseTarget &&
                  pendingAction === `claim:${purchaseTarget._id}`,
              )}
              disabled={Boolean(purchaseTarget && coins < purchaseTarget.price)}
            >
              <Coins className="h-3.5 w-3.5" aria-hidden="true" />
              Confirm purchase
            </Button>
          </>
        }
      >
        {purchaseTarget && (
          <div className="space-y-4">
            <BalanceChange coins={coins} cost={purchaseTarget.price} />

            {purchaseTarget.kind === 'perk' && (
              <p className="text-xs leading-relaxed text-muted">
                Adds{' '}
                <span className="font-medium text-foreground-secondary">
                  {purchaseTarget.perkQuantity}{' '}
                  {PERK_LABEL[purchaseTarget.perkType ?? ''] ?? 'perk'} use
                  {purchaseTarget.perkQuantity === 1 ? '' : 's'}
                </span>{' '}
                to your active perks.
              </p>
            )}

            {purchaseTarget.kind === 'perk' &&
              purchaseTarget.perkType === 'streak-freeze' &&
              streakFreezes + purchaseTarget.perkQuantity > 10 && (
                <p className="rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-xs text-gold">
                  Streak Freezes cap at 10 — only{' '}
                  {Math.max(0, 10 - streakFreezes)} more will be banked.
                </p>
              )}

            {purchaseError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {purchaseError}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Redeem real-life reward */}
      <Modal
        open={Boolean(redeemTarget)}
        onClose={() => {
          if (pendingAction === `custom:redeem:${redeemTarget?._id}`) return;
          setRedeemTarget(null);
          setRedeemError(null);
        }}
        size="sm"
        title="Redeem real-life reward"
        description={
          redeemTarget
            ? `Cash in ${redeemTarget.cost.toLocaleString()} Forge Coins for "${redeemTarget.name}".`
            : undefined
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setRedeemTarget(null);
                setRedeemError(null);
              }}
              disabled={Boolean(
                redeemTarget &&
                  pendingAction === `custom:redeem:${redeemTarget._id}`,
              )}
            >
              Not yet
            </Button>
            <Button
              onClick={() => void confirmRedeem()}
              loading={Boolean(
                redeemTarget &&
                  pendingAction === `custom:redeem:${redeemTarget._id}`,
              )}
              disabled={Boolean(redeemTarget && coins < redeemTarget.cost)}
            >
              <Gift className="h-3.5 w-3.5" aria-hidden="true" />
              Redeem now
            </Button>
          </>
        }
      >
        {redeemTarget && (
          <div className="space-y-4">
            {redeemTarget.description && (
              <p className="text-sm leading-relaxed text-muted">
                {redeemTarget.description}
              </p>
            )}
            <BalanceChange coins={coins} cost={redeemTarget.cost} />
            {redeemError && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {redeemError}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Create / edit real-life reward */}
      <Modal
        open={customModalOpen}
        onClose={closeCustomModal}
        size="sm"
        title={editingCustom ? 'Edit real-life reward' : 'New real-life reward'}
        description="Set the reward and its coin cost."
        footer={
          <>
            <Button
              variant="secondary"
              onClick={closeCustomModal}
              disabled={customSaving}
            >
              Cancel
            </Button>
            <Button type="submit" form="custom-reward-form" loading={customSaving}>
              {editingCustom ? 'Save changes' : 'Create reward'}
            </Button>
          </>
        }
      >
        <form
          id="custom-reward-form"
          onSubmit={(event) => void submitCustom(event)}
          noValidate
          className="space-y-4"
        >
          <Field
            label="Reward name"
            htmlFor="custom-reward-name"
            required
            error={customErrors.name}
          >
            <Input
              id="custom-reward-name"
              name="name"
              value={customForm.name}
              onChange={(event) =>
                setCustomForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
              placeholder="e.g. Order from my favorite takeout spot"
              maxLength={80}
              invalid={Boolean(customErrors.name)}
              autoFocus
            />
          </Field>

          <Field
            label="Description"
            htmlFor="custom-reward-description"
            hint="Optional."
          >
            <Textarea
              id="custom-reward-description"
              name="description"
              value={customForm.description}
              onChange={(event) =>
                setCustomForm((current) => ({
                  ...current,
                  description: event.target.value,
                }))
              }
              placeholder="A guilt-free dinner after a strong week."
              maxLength={240}
            />
          </Field>

          <Field
            label="Cost (Forge Coins)"
            htmlFor="custom-reward-cost"
            required
            error={customErrors.cost}
            hint={`You currently have ${coins.toLocaleString()} coins.`}
          >
            <Input
              id="custom-reward-cost"
              name="cost"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              value={customForm.cost}
              onChange={(event) =>
                setCustomForm((current) => ({
                  ...current,
                  cost: event.target.value,
                }))
              }
              placeholder="80"
              invalid={Boolean(customErrors.cost)}
            />
          </Field>

          {customFormError && (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
            >
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {customFormError}
            </p>
          )}
        </form>
      </Modal>

      {/* Delete real-life reward */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (pendingAction === `custom:delete:${deleteTarget?._id}`) return;
          setDeleteTarget(null);
          setDeleteError(null);
        }}
        size="sm"
        title="Delete real-life reward"
        description={
          deleteTarget ? `Delete "${deleteTarget.name}" from your reward list?` : undefined
        }
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                setDeleteTarget(null);
                setDeleteError(null);
              }}
              disabled={Boolean(
                deleteTarget &&
                  pendingAction === `custom:delete:${deleteTarget._id}`,
              )}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => void confirmDelete()}
              loading={Boolean(
                deleteTarget &&
                  pendingAction === `custom:delete:${deleteTarget._id}`,
              )}
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete reward
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          This action can't be undone.
        </p>
        {deleteError && (
          <p
            role="alert"
            className="mt-3 flex items-start gap-2 rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {deleteError}
          </p>
        )}
      </Modal>
    </DashboardLayout>
  );
}
