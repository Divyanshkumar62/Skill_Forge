/**
 * Shared profile metadata, defaults and validation helpers for the UI, demo
 * adapter and auth store. Mirrors backend/src/utils/profile.ts.
 */

export type AvatarAccent = 'violet' | 'azure' | 'gold' | 'rose' | 'emerald';

export interface UserProfile {
  headline: string;
  bio: string;
  location: string;
  website: string;
  timezone: string;
  avatarAccent: AvatarAccent;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export const AVATAR_ACCENT_OPTIONS: Array<{
  value: AvatarAccent;
  label: string;
  swatch: string;
  tile: string;
}> = [
  {
    value: 'violet',
    label: 'Violet',
    swatch: 'bg-accent',
    tile: 'bg-accent/15 text-accent-bright',
  },
  {
    value: 'azure',
    label: 'Azure',
    swatch: 'bg-secondary',
    tile: 'bg-secondary/15 text-secondary-bright',
  },
  {
    value: 'gold',
    label: 'Gold',
    swatch: 'bg-gold',
    tile: 'bg-gold/15 text-gold',
  },
  {
    value: 'rose',
    label: 'Rose',
    swatch: 'bg-tertiary',
    tile: 'bg-tertiary/15 text-tertiary-bright',
  },
  {
    value: 'emerald',
    label: 'Emerald',
    swatch: 'bg-success',
    tile: 'bg-success/15 text-success',
  },
];

export const AVATAR_ACCENTS = AVATAR_ACCENT_OPTIONS.map((option) => option.value);

export const PROFILE_TIMEZONE_OPTIONS: Array<{ value: string; label: string }> = [
  { value: 'UTC', label: 'UTC — Coordinated Universal Time' },
  { value: 'America/Los_Angeles', label: 'Los Angeles — Pacific Time' },
  { value: 'America/Denver', label: 'Denver — Mountain Time' },
  { value: 'America/Chicago', label: 'Chicago — Central Time' },
  { value: 'America/New_York', label: 'New York — Eastern Time' },
  { value: 'America/Toronto', label: 'Toronto — Eastern Time' },
  { value: 'America/Sao_Paulo', label: 'São Paulo — Brasília Time' },
  { value: 'Europe/London', label: 'London — Greenwich Mean Time' },
  { value: 'Europe/Berlin', label: 'Berlin — Central European Time' },
  { value: 'Europe/Paris', label: 'Paris — Central European Time' },
  { value: 'Europe/Madrid', label: 'Madrid — Central European Time' },
  { value: 'Africa/Lagos', label: 'Lagos — West Africa Time' },
  { value: 'Africa/Johannesburg', label: 'Johannesburg — South Africa Time' },
  { value: 'Asia/Dubai', label: 'Dubai — Gulf Standard Time' },
  { value: 'Asia/Kolkata', label: 'Kolkata — India Standard Time' },
  { value: 'Asia/Singapore', label: 'Singapore — Singapore Time' },
  { value: 'Asia/Shanghai', label: 'Shanghai — China Standard Time' },
  { value: 'Asia/Tokyo', label: 'Tokyo — Japan Standard Time' },
  { value: 'Australia/Sydney', label: 'Sydney — Australian Eastern Time' },
];

export const PROFILE_TIMEZONES = PROFILE_TIMEZONE_OPTIONS.map(
  (option) => option.value,
);

export const PROFILE_LIMITS = {
  nameMin: 2,
  nameMax: 60,
  headlineMax: 80,
  bioMax: 400,
  locationMax: 80,
  websiteMax: 200,
} as const;

export const PROFILE_NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M}\s'.-]*$/u;

export const STRONG_PASSWORD_PATTERN =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]+$/;

export function isAvatarAccent(value: unknown): value is AvatarAccent {
  return (
    typeof value === 'string' &&
    (AVATAR_ACCENTS as string[]).includes(value)
  );
}

export function isProfileTimezone(value: unknown): value is string {
  return typeof value === 'string' && PROFILE_TIMEZONES.includes(value);
}

export function detectTimezone(): string {
  try {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone && PROFILE_TIMEZONES.includes(timezone)) return timezone;
  } catch {
    // ignore environment errors
  }
  return 'UTC';
}

export function emptyUserProfile(): UserProfile {
  return {
    headline: '',
    bio: '',
    location: '',
    website: '',
    timezone: detectTimezone(),
    avatarAccent: 'violet',
    createdAt: null,
    updatedAt: null,
  };
}

/** Fill missing optional fields so the UI can always read a full profile. */
export function normalizeUserProfile(
  profile?: Partial<UserProfile> | null,
): UserProfile {
  return {
    headline: typeof profile?.headline === 'string' ? profile.headline : '',
    bio: typeof profile?.bio === 'string' ? profile.bio : '',
    location: typeof profile?.location === 'string' ? profile.location : '',
    website: typeof profile?.website === 'string' ? profile.website : '',
    timezone: isProfileTimezone(profile?.timezone)
      ? profile!.timezone!
      : detectTimezone(),
    avatarAccent: isAvatarAccent(profile?.avatarAccent)
      ? profile!.avatarAccent!
      : 'violet',
    createdAt: profile?.createdAt ?? null,
    updatedAt: profile?.updatedAt ?? null,
  };
}

export function isProfileCreated(
  profile?: Partial<UserProfile> | null,
): boolean {
  return Boolean(profile?.createdAt);
}

/** Returns a tile class pair for an avatar accent color. */
export function getAvatarAccentTile(accent?: string | null): string {
  const match = AVATAR_ACCENT_OPTIONS.find((option) => option.value === accent);
  return (match ?? AVATAR_ACCENT_OPTIONS[0]).tile;
}

export function getAvatarAccentSwatch(accent?: string | null): string {
  const match = AVATAR_ACCENT_OPTIONS.find((option) => option.value === accent);
  return (match ?? AVATAR_ACCENT_OPTIONS[0]).swatch;
}

export function getInitials(name?: string | null): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  return (parts[0][0] + (parts[1]?.[0] ?? '')).toUpperCase();
}

/** Accept "example.com" or "https://example.com" and return a normalized URL. */
export function normalizeWebsiteInput(raw: string): string | null {
  const value = raw.trim();
  if (!value) return '';
  if (value.length > PROFILE_LIMITS.websiteMax) return null;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    if (!url.hostname.includes('.') && url.hostname !== 'localhost') {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export function formatProfileDate(iso?: string | null): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export interface ProfileStrength {
  filled: number;
  total: number;
  pct: number;
  missing: string[];
}

/** Profile strength across the six details shown in the modal hero. */
export function getProfileStrength(
  name?: string | null,
  profile?: Partial<UserProfile> | null,
): ProfileStrength {
  const checks: Array<{ label: string; done: boolean }> = [
    { label: 'Name', done: Boolean(name?.trim()) },
    { label: 'Headline', done: Boolean(profile?.headline?.trim()) },
    { label: 'Bio', done: Boolean(profile?.bio?.trim()) },
    { label: 'Location', done: Boolean(profile?.location?.trim()) },
    { label: 'Website', done: Boolean(profile?.website?.trim()) },
    { label: 'Timezone', done: Boolean(profile?.timezone) },
  ];
  const filled = checks.filter((check) => check.done).length;
  const total = checks.length;
  return {
    filled,
    total,
    pct: Math.round((filled / total) * 100),
    missing: checks.filter((check) => !check.done).map((check) => check.label),
  };
}
