import { useEffect, useMemo, useState } from 'react';
import { Bell, Check, RotateCcw } from 'lucide-react';
import { Badge, Button } from '../../components/ui';
import { useNotifications } from '../notifications/store';
import { toast } from '../../lib/toast';
import { cn } from '../../lib/cn';

interface NotificationPreferences {
  habitReminders: boolean;
  goalReminders: boolean;
  milestoneReminders: boolean;
  streakReminders: boolean;
  gamificationNotifications: boolean;
  weeklyReports: boolean;
}

const DEFAULT_PREFERENCES: NotificationPreferences = {
  habitReminders: true,
  goalReminders: true,
  milestoneReminders: true,
  streakReminders: true,
  gamificationNotifications: true,
  weeklyReports: true,
};

type PreferenceKey = keyof NotificationPreferences;

const GROUPS: Array<{
  title: string;
  blurb: string;
  items: Array<{
    key: PreferenceKey;
    label: string;
    description: string;
  }>;
}> = [
  {
    title: 'Habits',
    blurb: 'Keep your daily routines on track.',
    items: [
      {
        key: 'habitReminders',
        label: 'Habit reminders',
        description: 'Get reminded when a habit is still unchecked for the day.',
      },
    ],
  },
  {
    title: 'Goals & milestones',
    blurb: 'Stay close to the bigger finish lines.',
    items: [
      {
        key: 'goalReminders',
        label: 'Goal reminders',
        description: 'Updates when an active goal is approaching its deadline.',
      },
      {
        key: 'milestoneReminders',
        label: 'Milestone reminders',
        description: 'Nudges for milestones coming up and celebrations when they land.',
      },
    ],
  },
  {
    title: 'Streaks & rewards',
    blurb: 'Progress, perks, and your Forge wallet.',
    items: [
      {
        key: 'streakReminders',
        label: 'Streak reminders',
        description: 'Motivation to keep your current streak alive.',
      },
      {
        key: 'gamificationNotifications',
        label: 'Gamification updates',
        description: 'XP gains, level ups, badges, purchases, and reward redemptions.',
      },
    ],
  },
  {
    title: 'Reports',
    blurb: 'A recap of how your week went.',
    items: [
      {
        key: 'weeklyReports',
        label: 'Weekly progress reports',
        description: 'A weekly summary of your completions, streaks, and XP.',
      },
    ],
  },
];

const PREFERENCE_KEYS = Object.keys(DEFAULT_PREFERENCES) as PreferenceKey[];

export default function PreferencesPanel() {
  const preferences = useNotifications((state) => state.preferences);
  const fetchPreferences = useNotifications(
    (state) => state.fetchNotificationPreferences,
  );
  const updatePreferences = useNotifications(
    (state) => state.updateNotificationPreferences,
  );

  const [local, setLocal] = useState<NotificationPreferences>(
    preferences ?? DEFAULT_PREFERENCES,
  );
  const [baseline, setBaseline] = useState<NotificationPreferences>(
    preferences ?? DEFAULT_PREFERENCES,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void fetchPreferences();
  }, [fetchPreferences]);

  useEffect(() => {
    if (!preferences) return;
    setLocal(preferences);
    setBaseline(preferences);
  }, [preferences]);

  const dirty = useMemo(
    () => PREFERENCE_KEYS.some((key) => local[key] !== baseline[key]),
    [local, baseline],
  );

  const togglePreference = (key: PreferenceKey) => {
    setLocal((current) => ({ ...current, [key]: !current[key] }));
    if (error) setError(null);
  };

  const handleReset = () => {
    setLocal(DEFAULT_PREFERENCES);
    setError(null);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    const result = await updatePreferences(local);
    setSaving(false);
    if (result.ok) {
      setBaseline(local);
      toast.success(
        'Preferences saved',
        'Your notification settings are up to date.',
      );
    } else {
      setError(result.error ?? "Couldn't save your preferences.");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-semibold leading-snug text-foreground">
            <Bell className="h-4 w-4 text-accent-bright" aria-hidden="true" />
            Notification preferences
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            Choose what lands in your feed. Your feed always keeps the 10
            latest notifications.
          </p>
        </div>
        {dirty && <Badge variant="warning">Unsaved changes</Badge>}
      </div>

      <div className="space-y-4">
        {GROUPS.map((group) => (
          <section key={group.title} aria-label={group.title}>
            <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3">
              <h4 className="text-2xs font-semibold uppercase tracking-wider text-muted-dim">
                {group.title}
              </h4>
              <p className="text-2xs text-muted-dim">{group.blurb}</p>
            </div>
            <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface-2/40">
              {group.items.map((item) => {
                const enabled = local[item.key];
                const labelId = `pref-${item.key}-label`;
                const descId = `pref-${item.key}-desc`;
                return (
                  <li
                    key={item.key}
                    className="flex items-center justify-between gap-4 px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p
                        id={labelId}
                        className="text-sm font-medium text-foreground"
                      >
                        {item.label}
                      </p>
                      <p id={descId} className="mt-0.5 text-xs leading-relaxed text-muted">
                        {item.description}
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-labelledby={labelId}
                      aria-describedby={descId}
                      onClick={() => togglePreference(item.key)}
                      disabled={saving}
                      className={cn(
                        'relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 disabled:cursor-not-allowed disabled:opacity-50',
                        enabled
                          ? 'border-accent/60 bg-accent'
                          : 'border-border-strong bg-surface-3',
                      )}
                    >
                      <span
                        className={cn(
                          'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform duration-150',
                          enabled ? 'translate-x-[22px]' : 'translate-x-1',
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleReset}
          disabled={saving}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Reset to defaults
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={() => void handleSave()}
          loading={saving}
          disabled={saving || !dirty}
        >
          {!saving && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
          Save preferences
        </Button>
      </div>
    </div>
  );
}
