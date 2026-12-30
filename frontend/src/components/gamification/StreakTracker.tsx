import { Flame, Sparkles } from 'lucide-react';
import { Badge, type BadgeVariant } from '../ui';
import { cn } from '../../lib/cn';

interface StreakTrackerProps {
  current: number;
  longest: number;
  lastUpdated?: string;
  className?: string;
}

type StreakStatus = 'active' | 'warning' | 'broken' | 'inactive';

function getDaysSince(iso?: string): number | null {
  if (!iso) return null;
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return null;
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const startOfThen = new Date(then);
  startOfThen.setHours(0, 0, 0, 0);
  return Math.floor((startOfToday.getTime() - startOfThen.getTime()) / 86_400_000);
}

const STATUS_META: Record<StreakStatus, { label: string; variant: BadgeVariant; message: string }> = {
  active: {
    label: 'Active',
    variant: 'gold',
    message: 'Keep the fire alive.',
  },
  warning: {
    label: 'At risk',
    variant: 'warning',
    message: 'Complete something today to keep your streak.',
  },
  broken: {
    label: 'Broken',
    variant: 'danger',
    message: 'Start a new streak today.',
  },
  inactive: {
    label: 'Inactive',
    variant: 'neutral',
    message: 'Complete a habit or task to begin.',
  },
};

export default function StreakTracker({
  current,
  longest,
  lastUpdated,
  className,
}: StreakTrackerProps) {
  const daysSince = getDaysSince(lastUpdated);

  const status: StreakStatus =
    daysSince === null
      ? 'inactive'
      : daysSince <= 0
        ? 'active'
        : daysSince === 1
          ? 'warning'
          : 'broken';

  const meta = STATUS_META[status];

  return (
    <section
      aria-label="Fire streak"
      className={cn(
        'sf-card flex h-full flex-col rounded-xl border border-gold/25 bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold"
            aria-hidden="true"
          >
            <Flame className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold leading-tight text-foreground">
              Fire streak
            </h3>
            <p className="mt-0.5 text-xs text-muted">Daily momentum</p>
          </div>
        </div>
        <Badge variant={meta.variant}>{meta.label}</Badge>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4">
        <div>
          <p className="font-display text-3xl font-semibold leading-none tracking-tight tabular-nums text-gold">
            {current}
            <span className="ml-1.5 font-sans text-xs font-medium tracking-normal text-muted">
              days
            </span>
          </p>
          <p className="mt-2 text-xs font-medium text-muted">Current streak</p>
        </div>
        <div>
          <p className="font-display text-2xl font-semibold leading-none tracking-tight tabular-nums text-foreground-secondary">
            {longest}
            <span className="ml-1.5 font-sans text-xs font-medium tracking-normal text-muted">
              days
            </span>
          </p>
          <p className="mt-2 text-xs font-medium text-muted">Longest streak</p>
        </div>
      </div>

      <p
        className={cn(
          'mt-auto flex items-center gap-1.5 pt-6 text-xs font-medium',
          status === 'active' && 'text-gold',
          status === 'warning' && 'text-gold',
          status === 'broken' && 'text-danger',
          status === 'inactive' && 'text-muted',
        )}
      >
        {status === 'active' && <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />}
        {meta.message}
      </p>
    </section>
  );
}
