import { Link } from 'react-router-dom';
import {
  Award,
  CalendarCheck,
  Compass,
  Crown,
  Flag,
  Flame,
  Footprints,
  Gem,
  Medal,
  Rocket,
  ShieldCheck,
  Star,
  Swords,
  Target,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '../../lib/cn';

interface Badge {
  _id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt: string;
}

interface BadgeDisplayProps {
  badges: Badge[];
  maxDisplay?: number;
  className?: string;
}

type BadgeTone = 'accent' | 'secondary' | 'gold' | 'tertiary';

const TONE_CLASSES: Record<BadgeTone, string> = {
  accent: 'bg-accent/15 text-accent-bright',
  secondary: 'bg-secondary/15 text-secondary-bright',
  gold: 'bg-gold/15 text-gold',
  tertiary: 'bg-tertiary/15 text-tertiary-bright',
};

const BADGE_META: Record<string, { icon: LucideIcon; tone: BadgeTone }> = {
  'first-step': { icon: Footprints, tone: 'accent' },
  'goal-getter': { icon: Target, tone: 'secondary' },
  'goal-master': { icon: Trophy, tone: 'gold' },
  'milestone-maker': { icon: Flag, tone: 'accent' },
  'path-builder': { icon: Compass, tone: 'secondary' },
  'streak-star': { icon: Flame, tone: 'gold' },
  'daily-hero': { icon: CalendarCheck, tone: 'secondary' },
  unstoppable: { icon: Rocket, tone: 'tertiary' },
  'consistency-king': { icon: Crown, tone: 'tertiary' },
  'century-club': { icon: Gem, tone: 'secondary' },
  'xp-rookie': { icon: Zap, tone: 'accent' },
  adept: { icon: ShieldCheck, tone: 'accent' },
  'xp-champion': { icon: Medal, tone: 'gold' },
  'forge-master': { icon: Swords, tone: 'gold' },
  'xp-legend': { icon: Star, tone: 'tertiary' },
};

const formatUnlocked = (iso: string) => {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

export default function BadgeDisplay({
  badges,
  maxDisplay = 4,
  className,
}: BadgeDisplayProps) {
  const displayedBadges = badges.slice(0, maxDisplay);
  const hiddenCount = Math.max(0, badges.length - maxDisplay);

  return (
    <section
      aria-label="Achievements"
      className={cn(
        'sf-card flex h-full flex-col rounded-xl border border-border bg-surface p-5 shadow-card',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-bright"
            aria-hidden="true"
          >
            <Award className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-display text-base font-semibold leading-tight text-foreground">
              Achievements
            </h3>
            <p className="mt-0.5 text-xs text-muted">
              {badges.length > 0 ? `${badges.length} unlocked` : 'Nothing unlocked yet'}
            </p>
          </div>
        </div>
        <Link
          to="/badges"
          className="shrink-0 rounded text-xs font-medium text-accent-bright transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
        >
          View all
        </Link>
      </div>

      {badges.length === 0 ? (
        <div className="mt-5 flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed border-border-strong px-4 py-6 text-center">
          <Award className="h-5 w-5 text-muted-dim" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-foreground-secondary">No achievements yet</p>
          <p className="mt-1 text-xs text-muted">
            Complete habits and tasks to unlock your first badge.
          </p>
        </div>
      ) : (
        <ul className="mt-5 grid flex-1 grid-cols-2 content-start gap-2.5">
          {displayedBadges.map((badge) => {
            const meta = BADGE_META[badge._id] ?? { icon: Award, tone: 'accent' as BadgeTone };
            const Icon = meta.icon;
            return (
              <li
                key={badge._id}
                title={`${badge.name}: ${badge.description}`}
                className="flex min-w-0 items-center gap-2.5 rounded-lg border border-border bg-surface-2/60 p-2.5 transition-colors duration-150 hover:border-border-strong hover:bg-surface-2"
              >
                <span
                  className={cn(
                    'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                    TONE_CLASSES[meta.tone],
                  )}
                  aria-hidden="true"
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-foreground">{badge.name}</p>
                  <p className="mt-0.5 text-2xs text-muted-dim">
                    {formatUnlocked(badge.unlockedAt)}
                  </p>
                </div>
              </li>
            );
          })}
          {hiddenCount > 0 && (
            <li className="flex min-w-0 items-center justify-center gap-1.5 rounded-lg border border-dashed border-border-strong p-2.5 text-center">
              <p className="font-display text-base font-semibold tabular-nums text-muted">
                +{hiddenCount}
              </p>
              <p className="text-2xs text-muted-dim">more earned</p>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
