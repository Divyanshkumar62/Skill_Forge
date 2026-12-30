import { Zap } from 'lucide-react';
import { cn } from '../../lib/cn';
import { getLevelProgress } from '../../lib/xp';

interface XpBarProps {
  currentXp: number;
  level?: number;
  className?: string;
}

export default function XpBar({ currentXp, className }: XpBarProps) {
  const progress = getLevelProgress(currentXp);
  const {
    level,
    isMaxLevel,
    xpIntoLevel,
    xpForLevel,
    remainingXp,
    pct,
  } = progress;
  const roundedPct = Math.round(pct);

  return (
    <section
      aria-label="Level progression"
      className={cn(
        'sf-card flex h-full flex-col rounded-xl border border-border bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-center gap-3">
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-bright"
          aria-hidden="true"
        >
          <Zap className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-base font-semibold leading-tight text-foreground">
            Level {level}
            {isMaxLevel && (
              <span className="ml-2 align-middle text-2xs font-semibold uppercase tracking-wider text-gold">
                Max
              </span>
            )}
          </h3>
          <p className="mt-0.5 text-xs tabular-nums text-muted">
            {currentXp.toLocaleString()} XP lifetime
          </p>
        </div>
      </div>

      <div className="mt-auto pt-6">
        <div className="flex items-end justify-between gap-3">
          {isMaxLevel ? (
            <p className="font-display text-3xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
              Max level
            </p>
          ) : (
            <p className="font-display text-3xl font-semibold leading-none tracking-tight tabular-nums text-foreground">
              {xpIntoLevel}
              <span className="ml-1.5 font-sans text-xs font-medium tracking-normal tabular-nums text-muted">
                / {xpForLevel} XP
              </span>
            </p>
          )}
          <p className="pb-0.5 text-xs font-medium tabular-nums text-muted">
            {isMaxLevel ? 'Every level unlocked' : `${remainingXp} XP to Level ${level + 1}`}
          </p>
        </div>

        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={roundedPct}
          aria-label={`Level ${level} progress`}
          className="mt-3 h-2 w-full overflow-hidden rounded-full bg-surface-3"
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </section>
  );
}
