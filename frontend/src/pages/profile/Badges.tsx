import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  Check,
  Lock,
  Trophy,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  Badge,
  Button,
  EmptyState,
  Modal,
  PageHeader,
  Progress,
  Skeleton,
  type ProgressTone,
} from '../../components/ui';
import { useGamification } from '../../features/gamification/store';
import { useRewards } from '../../features/rewards/store';
import {
  CATEGORY_LABEL,
  LOCKED_MEDALLION,
  RARITY_BADGE_VARIANT,
  RARITY_LABEL,
  RARITY_MEDALLION,
  RARITY_ORDER,
  getBadgeIcon,
  type BadgeCategory,
  type BadgeRarity,
} from '../../lib/badgeMeta';
import { cn } from '../../lib/cn';

type CategoryFilter = 'all' | BadgeCategory;
type StatusFilter = 'all' | 'earned' | 'locked';

const CATEGORY_OPTIONS: Array<{ value: CategoryFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'goals', label: 'Goals' },
  { value: 'consistency', label: 'Consistency' },
  { value: 'mastery', label: 'Mastery' },
];

const STATUS_OPTIONS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'earned', label: 'Earned' },
  { value: 'locked', label: 'Locked' },
];

const PROGRESS_TONE: Record<BadgeRarity, ProgressTone> = {
  common: 'accent',
  rare: 'secondary',
  epic: 'epic',
  legendary: 'warning',
  mythic: 'accent',
};

function formatDate(iso?: string): string {
  if (!iso) return 'Unlocked';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Unlocked';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function Medallion({
  id,
  rarity,
  earned,
  size = 'md',
}: {
  id: string;
  rarity: BadgeRarity;
  earned: boolean;
  size?: 'md' | 'lg';
}) {
  const Icon = getBadgeIcon(id);
  return (
    <span
      className={cn(
        'relative flex shrink-0 items-center justify-center rounded-full border-2 transition-transform duration-200',
        size === 'lg' ? 'h-24 w-24' : 'h-16 w-16',
        earned ? RARITY_MEDALLION[rarity] : LOCKED_MEDALLION,
        earned &&
          'shadow-[inset_0_2px_0_rgb(255_255_255/0.28),inset_0_-5px_10px_rgb(0_0_0/0.35),0_0_22px_-6px_currentColor] group-hover:scale-105',
      )}
      aria-hidden="true"
    >
      <span className="absolute inset-1.5 rounded-full border border-white/10" />
      <Icon className={size === 'lg' ? 'h-10 w-10' : 'h-7 w-7'} />
      {!earned && (
        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-border bg-surface text-muted">
          <Lock className="h-3 w-3" />
        </span>
      )}
    </span>
  );
}

const segmentedButton = (active: boolean) =>
  cn(
    'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70',
    active
      ? 'bg-accent/15 text-accent-bright'
      : 'text-muted hover:bg-surface-3 hover:text-foreground',
  );

export default function Badges() {
  const { cabinet, loading: badgesLoading, error, loadBadgeData } =
    useGamification();
  const badgeWallTheme = useRewards(
    (state) => state.shop?.equipped.badgeTheme ?? null,
  );

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    void loadBadgeData();
  }, [loadBadgeData]);

  const catalog = cabinet?.catalog ?? [];
  const earnedBadges = useMemo(
    () => catalog.filter((badge) => badge.earned),
    [catalog],
  );
  const lockedBadges = useMemo(
    () => catalog.filter((badge) => !badge.earned),
    [catalog],
  );

  const rarestEarned = useMemo(() => {
    if (earnedBadges.length === 0) return null;
    return [...earnedBadges].sort(
      (a, b) =>
        RARITY_ORDER[b.rarity] - RARITY_ORDER[a.rarity] ||
        new Date(b.unlockedAt ?? 0).getTime() -
          new Date(a.unlockedAt ?? 0).getTime(),
    )[0];
  }, [earnedBadges]);

  const closestLocked = useMemo(() => {
    if (lockedBadges.length === 0) return null;
    return [...lockedBadges].sort(
      (a, b) =>
        b.progress.pct - a.progress.pct ||
        RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity],
    )[0];
  }, [lockedBadges]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: catalog.length,
      goals: 0,
      consistency: 0,
      mastery: 0,
    };
    for (const badge of catalog) counts[badge.category] += 1;
    return counts;
  }, [catalog]);

  const statusCounts = useMemo(
    () => ({
      all: catalog.length,
      earned: earnedBadges.length,
      locked: lockedBadges.length,
    }),
    [catalog.length, earnedBadges.length, lockedBadges.length],
  );

  const visibleBadges = useMemo(() => {
    const rank: Record<string, number> = { earned: 0, locked: 1 };
    return catalog
      .filter((badge) => {
        if (category !== 'all' && badge.category !== category) return false;
        if (status === 'earned' && !badge.earned) return false;
        if (status === 'locked' && badge.earned) return false;
        return true;
      })
      .sort((a, b) => {
        const byStatus = rank[String(a.earned)] - rank[String(b.earned)];
        if (byStatus !== 0) return byStatus;
        if (a.earned && b.earned) {
          return (
            new Date(b.unlockedAt ?? 0).getTime() -
            new Date(a.unlockedAt ?? 0).getTime()
          );
        }
        return (
          RARITY_ORDER[a.rarity] - RARITY_ORDER[b.rarity] ||
          b.progress.pct - a.progress.pct
        );
      });
  }, [catalog, category, status]);

  const selected = useMemo(
    () => catalog.find((badge) => badge.id === selectedId) ?? null,
    [catalog, selectedId],
  );

  const totalEarned = cabinet?.totalEarned ?? 0;
  const total = cabinet?.total ?? 0;
  const completionPct = total > 0 ? Math.round((totalEarned / total) * 100) : 0;
  const showSkeleton = !cabinet && badgesLoading;
  const hasActiveFilters = category !== 'all' || status !== 'all';

  const clearFilters = () => {
    setCategory('all');
    setStatus('all');
  };

  return (
    <DashboardLayout>
      <PageHeader
        title="Trophy cabinet"
        description="Every medal you've earned, and the ones still within reach."
      />

      <div className="space-y-6">
        {error && !cabinet && !badgesLoading && (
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
            <Button variant="secondary" size="sm" onClick={() => void loadBadgeData()}>
              Try again
            </Button>
          </div>
        )}

        {showSkeleton ? (
          <>
            <div className="sf-card rounded-xl border border-border bg-surface p-5 shadow-card">
              <div className="flex items-center gap-4">
                <Skeleton className="h-20 w-20 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2.5">
                  <Skeleton className="h-3 w-28" />
                  <Skeleton className="h-5 w-52" />
                  <Skeleton className="h-2 w-full max-w-sm" />
                </div>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 xl:grid-cols-5">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((item) => (
                <div
                  key={item}
                  className="sf-card flex flex-col items-center rounded-xl border border-border bg-surface p-4"
                >
                  <Skeleton className="h-16 w-16 rounded-full" />
                  <Skeleton className="mt-3 h-3.5 w-24" />
                  <Skeleton className="mt-2 h-2.5 w-16" />
                </div>
              ))}
            </div>
          </>
        ) : cabinet ? (
          <>
            {/* Cabinet summary */}
            <section
              aria-label="Trophy cabinet summary"
              className="sf-card rounded-xl border border-border bg-surface p-5 shadow-card"
            >
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex min-w-0 items-center gap-4">
                  {rarestEarned ? (
                    <Medallion
                      id={rarestEarned.id}
                      rarity={rarestEarned.rarity}
                      earned
                      size="lg"
                    />
                  ) : (
                    <span
                      className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-2 border-dashed border-border-strong bg-surface-2/60 text-muted-dim"
                      aria-hidden="true"
                    >
                      <Trophy className="h-10 w-10" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
                      {rarestEarned
                        ? `Rarest medal · ${RARITY_LABEL[rarestEarned.rarity]}`
                        : 'Your collection starts here'}
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-foreground">
                      <span className="tabular-nums">{totalEarned}</span>
                      <span className="text-muted"> / {total}</span>{' '}
                      <span className="text-base font-medium text-foreground-secondary">
                        medals earned
                      </span>
                    </h2>
                    <div className="mt-2.5 flex max-w-md items-center gap-3">
                      <Progress
                        value={totalEarned}
                        max={Math.max(total, 1)}
                        tone="accent"
                        label="Trophy cabinet completion"
                      />
                      <span className="shrink-0 text-2xs font-semibold tabular-nums text-muted">
                        {completionPct}%
                      </span>
                    </div>
                  </div>
                </div>

                {closestLocked && (
                  <div className="w-full rounded-lg border border-border bg-surface-2/50 p-4 lg:w-80 lg:shrink-0">
                    <div className="flex items-center gap-2">
                      <Award
                        className="h-4 w-4 shrink-0 text-accent-bright"
                        aria-hidden="true"
                      />
                      <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
                        Next up
                      </p>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-3">
                      <p className="truncate text-sm font-medium text-foreground-secondary">
                        {closestLocked.name}
                      </p>
                      <span className="shrink-0 text-2xs font-semibold tabular-nums text-muted">
                        {closestLocked.progress.raw.toLocaleString()} /{' '}
                        {closestLocked.progress.target.toLocaleString()}
                      </span>
                    </div>
                    <Progress
                      value={closestLocked.progress.current}
                      max={closestLocked.progress.target}
                      tone={PROGRESS_TONE[closestLocked.rarity]}
                      size="sm"
                      className="mt-2"
                      label={`${closestLocked.name} progress`}
                    />
                  </div>
                )}
              </div>
            </section>

            {/* Filters */}
            <div className="sf-sweep flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
              <div
                role="group"
                aria-label="Filter medals by category"
                className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-border bg-surface-2 p-1"
              >
                {CATEGORY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={category === option.value}
                    onClick={() => setCategory(option.value)}
                    className={segmentedButton(category === option.value)}
                  >
                    {option.label}
                    <span
                      className={cn(
                        'text-2xs tabular-nums',
                        category === option.value
                          ? 'text-accent-bright/80'
                          : 'text-muted-dim',
                      )}
                    >
                      {categoryCounts[option.value]}
                    </span>
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="Filter medals by status"
                className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-surface-2 p-1"
              >
                {STATUS_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={status === option.value}
                    onClick={() => setStatus(option.value)}
                    className={segmentedButton(status === option.value)}
                  >
                    {option.label}
                    <span
                      className={cn(
                        'text-2xs tabular-nums',
                        status === option.value
                          ? 'text-accent-bright/80'
                          : 'text-muted-dim',
                      )}
                    >
                      {statusCounts[option.value]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Trophy cabinet display */}
            <section
              aria-label="Trophy cabinet"
              data-sf-badge-theme={badgeWallTheme ?? undefined}
              className="sf-trophy-case rounded-2xl p-4 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Trophy className="h-5 w-5 text-gold" aria-hidden="true" />
                  <h2 className="font-display text-base font-semibold text-foreground">
                    Medals
                  </h2>
                  <span className="text-xs text-muted">
                    {hasActiveFilters
                      ? `${visibleBadges.length} shown`
                      : `${earnedBadges.length} earned · ${lockedBadges.length} locked`}
                  </span>
                </div>
                {category !== 'all' && (
                  <Badge variant="outline">{CATEGORY_LABEL[category]}</Badge>
                )}
              </div>

              {visibleBadges.length > 0 ? (
                <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 xl:grid-cols-5">
                  {visibleBadges.map((badge) => (
                    <button
                      key={badge.id}
                      type="button"
                      onClick={() => setSelectedId(badge.id)}
                      aria-label={`${badge.name} — ${
                        badge.earned
                          ? `earned ${formatDate(badge.unlockedAt)}`
                          : `locked, ${badge.progress.raw} of ${badge.progress.target}, ${badge.progress.pct}%`
                      }`}
                      className={cn(
                        'group relative flex cursor-pointer flex-col items-center rounded-xl border px-3 pb-4 pt-5 text-center transition-[background-color,border-color] duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70',
                        badge.earned
                          ? 'sf-medal-slot border-gold/25 bg-gradient-to-b from-gold/[0.08] via-transparent to-transparent hover:border-gold/45'
                          : 'border-border/60 bg-surface/40 hover:border-border-strong hover:bg-surface-2/50',
                      )}
                    >
                      <Medallion
                        id={badge.id}
                        rarity={badge.rarity}
                        earned={badge.earned}
                      />
                      <span
                        className={cn(
                          'mt-3 h-1.5 w-16 rounded-full',
                          badge.earned
                            ? 'bg-gradient-to-r from-transparent via-gold/55 to-transparent'
                            : 'bg-border/60',
                        )}
                        aria-hidden="true"
                      />
                      <p
                        className={cn(
                          'mt-2.5 text-sm font-medium leading-snug',
                          badge.earned ? 'text-foreground' : 'text-muted',
                        )}
                      >
                        {badge.name}
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 text-2xs font-semibold uppercase tracking-wider',
                          badge.earned ? 'text-muted' : 'text-muted-dim',
                        )}
                      >
                        {RARITY_LABEL[badge.rarity]}
                      </p>

                      {badge.earned ? (
                        <p className="mt-2 flex items-center gap-1 text-2xs text-muted-dim">
                          <Check className="h-3 w-3 text-success" aria-hidden="true" />
                          {formatDate(badge.unlockedAt)}
                        </p>
                      ) : (
                        <div className="mt-3 w-full max-w-[140px]">
                          <Progress
                            value={badge.progress.current}
                            max={badge.progress.target}
                            tone={PROGRESS_TONE[badge.rarity]}
                            size="sm"
                            label={`${badge.name} progress`}
                          />
                          <p className="mt-1.5 text-2xs tabular-nums text-muted">
                            {badge.progress.raw.toLocaleString()} /{' '}
                            {badge.progress.target.toLocaleString()}
                          </p>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Award}
                  title="No medals match these filters"
                  description="Switch the category or status filter to see the rest of your cabinet."
                  className="mt-5"
                  action={
                    <Button variant="secondary" size="sm" onClick={clearFilters}>
                      Clear filters
                    </Button>
                  }
                />
              )}
            </section>
          </>
        ) : null}
      </div>

      {/* Medal detail */}
      <Modal
        open={Boolean(selected)}
        onClose={() => setSelectedId(null)}
        size="sm"
        title={selected?.name ?? 'Medal details'}
        description={
          selected
            ? `${RARITY_LABEL[selected.rarity]} · ${CATEGORY_LABEL[selected.category]}`
            : undefined
        }
        footer={
          <Button variant="secondary" onClick={() => setSelectedId(null)}>
            Close
          </Button>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center">
              <Medallion
                id={selected.id}
                rarity={selected.rarity}
                earned={selected.earned}
                size="lg"
              />
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <Badge variant={RARITY_BADGE_VARIANT[selected.rarity]}>
                  {RARITY_LABEL[selected.rarity]}
                </Badge>
                <Badge variant="outline">
                  {CATEGORY_LABEL[selected.category]}
                </Badge>
                {selected.earned ? (
                  <Badge variant="success" className="gap-1">
                    <Check className="h-3 w-3" aria-hidden="true" />
                    Earned
                  </Badge>
                ) : (
                  <Badge variant="neutral" className="gap-1">
                    <Lock className="h-3 w-3" aria-hidden="true" />
                    Locked
                  </Badge>
                )}
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {selected.description}
              </p>
            </div>

            <div className="rounded-lg border border-border bg-surface-2/60 p-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
                  Requirement
                </p>
                <p className="text-xs font-medium text-foreground-secondary">
                  {selected.requirement}
                </p>
              </div>
              {selected.earned ? (
                <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-success">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Unlocked {formatDate(selected.unlockedAt)}
                </p>
              ) : (
                <>
                  <div className="mt-3">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="text-muted">Your progress</span>
                      <span className="font-semibold tabular-nums text-foreground">
                        {Math.min(
                          selected.progress.raw,
                          selected.progress.target,
                        ).toLocaleString()}{' '}
                        / {selected.progress.target.toLocaleString()}
                      </span>
                    </div>
                    <Progress
                      value={selected.progress.current}
                      max={selected.progress.target}
                      tone={PROGRESS_TONE[selected.rarity]}
                      size="md"
                      className="mt-2"
                      label={`${selected.name} requirement progress`}
                    />
                  </div>
                  <p className="mt-3 text-xs text-muted-dim">
                    {Math.max(
                      0,
                      selected.progress.target - selected.progress.raw,
                    ).toLocaleString()}{' '}
                    to go.
                  </p>
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
