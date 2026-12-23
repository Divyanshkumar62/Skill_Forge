import {
  ArrowUpRight,
  Coins,
  Flame,
  Frame,
  LayoutGrid,
  Medal,
  Palette,
  Tag,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { Button, Progress, Skeleton } from '../../components/ui';
import { useGamification } from '../gamification/store';
import { getEquippedItem, useRewards } from '../rewards/store';
import type { RewardSlot } from '../rewards/types';
import { cn } from '../../lib/cn';
import { getLevelProgress } from '../../lib/xp';

const LOADOUT_SLOTS: Array<{
  key: RewardSlot;
  label: string;
  icon: LucideIcon;
}> = [
  { key: 'theme', label: 'Theme', icon: Palette },
  { key: 'frame', label: 'Frame', icon: Frame },
  { key: 'title', label: 'Title', icon: Tag },
  { key: 'backdrop', label: 'Backdrop', icon: LayoutGrid },
  { key: 'badgeTheme', label: 'Medal wall', icon: Medal },
];

export default function ProgressPanel({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const { xp, level, coins, streak, cabinet, badgesLoading } = useGamification();
  const shop = useRewards((state) => state.shop);

  const xpProgress = getLevelProgress(xp);
  const statsLoading = badgesLoading && !cabinet;

  return (
    <div className="space-y-5">
      {/* Compact stats */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface-2/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
              Level &amp; XP
            </p>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent-bright"
              aria-hidden="true"
            >
              <Zap className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold leading-none text-foreground">
            Level {level}
          </p>
          <Progress
            value={xpProgress.xpIntoLevel}
            max={xpProgress.xpForLevel}
            tone="accent"
            className="mt-3"
            label="Level progress"
          />
          <p className="mt-1.5 text-2xs text-muted">
            {xp.toLocaleString()} lifetime XP ·{' '}
            {xpProgress.isMaxLevel
              ? 'Max level reached'
              : `${xpProgress.remainingXp.toLocaleString()} XP to Level ${level + 1}`}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface-2/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
              Forge Coins
            </p>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold/15 text-gold"
              aria-hidden="true"
            >
              <Coins className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
            {coins.toLocaleString()}
          </p>
          <p className="mt-3 text-2xs text-muted">
            Spendable in the reward shop.
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface-2/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
              Streak
            </p>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold/15 text-gold"
              aria-hidden="true"
            >
              <Flame className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
            {streak.current}{' '}
            <span className="text-sm font-medium text-muted">
              day{streak.current === 1 ? '' : 's'}
            </span>
          </p>
          <p className="mt-3 text-2xs text-muted">
            Longest streak: {streak.longest} day{streak.longest === 1 ? '' : 's'}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface-2/50 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
              Badges
            </p>
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary/15 text-secondary-bright"
              aria-hidden="true"
            >
              <Trophy className="h-4 w-4" />
            </span>
          </div>
          {statsLoading ? (
            <Skeleton className="mt-2 h-8 w-24" />
          ) : (
            <p className="mt-2 font-display text-2xl font-semibold leading-none tabular-nums text-foreground">
              {cabinet ? (
                <>
                  {cabinet.totalEarned}
                  <span className="text-sm font-medium text-muted">
                    {' '}
                    / {cabinet.total}
                  </span>
                </>
              ) : (
                '—'
              )}
            </p>
          )}
          <Progress
            value={cabinet?.totalEarned ?? 0}
            max={cabinet?.total || 1}
            tone="secondary"
            className="mt-3"
            label="Badge collection progress"
          />
        </div>
      </div>

      {/* Equipped loadout */}
      <section
        aria-label="Equipped loadout"
        className="rounded-xl border border-border bg-surface-2/40 p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h4 className="font-display text-sm font-semibold text-foreground">
            Equipped
          </h4>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('/badges')}
            >
              Trophy cabinet
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => onNavigate('/rewards')}
            >
              Reward shop
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {LOADOUT_SLOTS.map(({ key, label, icon: Icon }) => {
            const item = getEquippedItem(shop, key);
            return (
              <div
                key={key}
                className={cn(
                  'flex items-center gap-2.5 rounded-lg border px-3 py-2.5',
                  item
                    ? 'border-accent/40 bg-accent/[0.06]'
                    : 'border-dashed border-border-strong bg-surface/40',
                )}
              >
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                    item
                      ? 'bg-accent/15 text-accent-bright'
                      : 'bg-surface-3 text-muted-dim',
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-2xs uppercase tracking-wider text-muted-dim">
                    {label}
                  </p>
                  <p
                    className={cn(
                      'truncate text-xs font-medium',
                      item ? 'text-foreground' : 'text-muted-dim',
                    )}
                  >
                    {item ? item.name : 'Not equipped'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
