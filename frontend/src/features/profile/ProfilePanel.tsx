import { useMemo, useState, type FormEvent } from 'react';
import { Check, Globe, Info, Sparkles } from 'lucide-react';
import { Badge, Button, Field, Input, Select, Textarea } from '../../components/ui';
import { useAuth } from '../auth/store';
import { useProfile } from './store';
import { toast } from '../../lib/toast';
import { cn } from '../../lib/cn';
import {
  AVATAR_ACCENT_OPTIONS,
  PROFILE_LIMITS,
  PROFILE_NAME_PATTERN,
  PROFILE_TIMEZONE_OPTIONS,
  detectTimezone,
  isProfileCreated,
  normalizeUserProfile,
  normalizeWebsiteInput,
  type AvatarAccent,
} from '../../lib/profile';

interface ProfileFormState {
  name: string;
  headline: string;
  bio: string;
  location: string;
  website: string;
  timezone: string;
  avatarAccent: AvatarAccent;
}

type ProfileField = 'name' | 'headline' | 'bio' | 'location' | 'website';
type ProfileErrors = Partial<Record<ProfileField, string>>;

function toFormState(user: ReturnType<typeof useAuth.getState>['user']): ProfileFormState {
  const profile = normalizeUserProfile(user?.profile);
  return {
    name: user?.name ?? '',
    headline: profile.headline,
    bio: profile.bio,
    location: profile.location,
    website: profile.website,
    timezone: profile.timezone || detectTimezone(),
    avatarAccent: profile.avatarAccent,
  };
}

function snapshot(values: ProfileFormState): string {
  return JSON.stringify({
    name: values.name.trim(),
    headline: values.headline.trim(),
    bio: values.bio.trim(),
    location: values.location.trim(),
    website: values.website.trim(),
    timezone: values.timezone,
    avatarAccent: values.avatarAccent,
  });
}

function validateProfile(values: ProfileFormState): {
  errors: ProfileErrors;
  websiteNormalized: string;
} {
  const errors: ProfileErrors = {};
  const name = values.name.trim();
  const headline = values.headline.trim();
  const bio = values.bio.trim();
  const location = values.location.trim();
  const website = values.website.trim();

  if (!name) {
    errors.name = 'Enter your name.';
  } else if (
    name.length < PROFILE_LIMITS.nameMin ||
    name.length > PROFILE_LIMITS.nameMax
  ) {
    errors.name = `Name must be ${PROFILE_LIMITS.nameMin}–${PROFILE_LIMITS.nameMax} characters long.`;
  } else if (!PROFILE_NAME_PATTERN.test(name)) {
    errors.name =
      "Use letters, spaces, apostrophes, hyphens, or periods only.";
  }

  if (headline.length > PROFILE_LIMITS.headlineMax) {
    errors.headline = `Keep your headline to ${PROFILE_LIMITS.headlineMax} characters or fewer.`;
  }
  if (bio.length > PROFILE_LIMITS.bioMax) {
    errors.bio = `Keep your bio to ${PROFILE_LIMITS.bioMax} characters or fewer.`;
  }
  if (location.length > PROFILE_LIMITS.locationMax) {
    errors.location = `Keep your location to ${PROFILE_LIMITS.locationMax} characters or fewer.`;
  }

  let websiteNormalized = '';
  if (website) {
    const normalized = normalizeWebsiteInput(website);
    if (normalized === null) {
      errors.website = 'Enter a valid URL, like https://your-site.com.';
    } else {
      websiteNormalized = normalized;
    }
  }

  return { errors, websiteNormalized };
}

export default function ProfilePanel() {
  const user = useAuth((state) => state.user);
  const saveProfile = useProfile((state) => state.saveProfile);
  const saving = useProfile((state) => state.saving);

  const [initial, setInitial] = useState<ProfileFormState>(() =>
    toFormState(user),
  );
  const [form, setForm] = useState<ProfileFormState>(initial);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const created = isProfileCreated(user?.profile) || Boolean(user?.profileComplete);
  const dirty = useMemo(
    () => snapshot(form) !== snapshot(initial),
    [form, initial],
  );

  const updateField = <K extends keyof ProfileFormState>(
    field: K,
    value: ProfileFormState[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (formError) setFormError(null);
    if (field !== 'avatarAccent' && field !== 'timezone' && errors[field as ProfileField]) {
      setErrors((current) => ({ ...current, [field as ProfileField]: undefined }));
    }
  };

  const resetForm = () => {
    setForm(initial);
    setErrors({});
    setFormError(null);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const { errors: nextErrors, websiteNormalized } = validateProfile(form);
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const creating = !created;
    const payload = {
      name: form.name.trim(),
      headline: form.headline.trim(),
      bio: form.bio.trim(),
      location: form.location.trim(),
      website: websiteNormalized,
      timezone: form.timezone,
      avatarAccent: form.avatarAccent,
    };

    const result = await saveProfile(payload);
    if (result.ok) {
      const saved: ProfileFormState = {
        ...payload,
      };
      setForm(saved);
      setInitial(saved);
      setErrors({});
      toast.success(
        creating ? 'Profile created' : 'Profile updated',
        creating
          ? 'Your profile is live across the workspace.'
          : 'Your changes are live across the workspace.',
      );
    } else {
      setFormError(result.error ?? "Couldn't save your profile.");
    }
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Display name"
          htmlFor="profile-name"
          required
          error={errors.name}
        >
          <Input
            id="profile-name"
            name="name"
            value={form.name}
            onChange={(event) => updateField('name', event.target.value)}
            placeholder="Alex Morgan"
            autoComplete="name"
            maxLength={PROFILE_LIMITS.nameMax + 10}
            invalid={Boolean(errors.name)}
            disabled={saving}
            autoFocus
          />
        </Field>

        <Field
          label="Headline"
          htmlFor="profile-headline"
          error={errors.headline}
        >
          <Input
            id="profile-headline"
            name="headline"
            value={form.headline}
            onChange={(event) => updateField('headline', event.target.value)}
            placeholder="Building better habits, one day at a time"
            maxLength={PROFILE_LIMITS.headlineMax}
            invalid={Boolean(errors.headline)}
            disabled={saving}
          />
        </Field>
      </div>

      <Field label="Bio" htmlFor="profile-bio" error={errors.bio}>
        <Textarea
          id="profile-bio"
          name="bio"
          value={form.bio}
          onChange={(event) => updateField('bio', event.target.value)}
          placeholder="What you're working on and what keeps you going"
          maxLength={PROFILE_LIMITS.bioMax}
          rows={4}
          invalid={Boolean(errors.bio)}
          disabled={saving}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Location"
          htmlFor="profile-location"
          error={errors.location}
        >
          <Input
            id="profile-location"
            name="location"
            value={form.location}
            onChange={(event) => updateField('location', event.target.value)}
            placeholder="City, region, or time zone label"
            maxLength={PROFILE_LIMITS.locationMax}
            autoComplete="address-level2"
            invalid={Boolean(errors.location)}
            disabled={saving}
          />
        </Field>

        <Field label="Timezone" htmlFor="profile-timezone" required>
          <Select
            id="profile-timezone"
            name="timezone"
            value={form.timezone}
            onChange={(event) => updateField('timezone', event.target.value)}
            disabled={saving}
          >
            {PROFILE_TIMEZONE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Website" htmlFor="profile-website" error={errors.website}>
        <div className="relative">
          <Globe
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-dim"
            aria-hidden="true"
          />
          <Input
            id="profile-website"
            name="website"
            value={form.website}
            onChange={(event) => updateField('website', event.target.value)}
            placeholder="Portfolio, LinkedIn, or personal site"
            maxLength={PROFILE_LIMITS.websiteMax}
            autoComplete="url"
            inputMode="url"
            className="pl-9"
            invalid={Boolean(errors.website)}
            disabled={saving}
          />
        </div>
      </Field>

      <div role="radiogroup" aria-label="Avatar color" className="space-y-2">
        <div className="flex items-center gap-1.5">
          <p className="text-sm font-medium text-foreground-secondary">
            Avatar color
          </p>
          <span className="group relative inline-flex">
            <button
              type="button"
              aria-label="About avatar color"
              aria-describedby="avatar-color-help"
              className="inline-flex h-5 w-5 cursor-help items-center justify-center rounded-full text-muted-dim transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span
              id="avatar-color-help"
              role="tooltip"
              className="pointer-events-none invisible absolute left-0 top-full z-20 mt-1.5 w-56 rounded-lg border border-border bg-surface px-3 py-2 text-xs font-normal leading-relaxed text-foreground-secondary opacity-0 shadow-popover transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
            >
              Changes your avatar color in the sidebar, top bar, and this
              card.
            </span>
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {AVATAR_ACCENT_OPTIONS.map((option) => {
            const selected = form.avatarAccent === option.value;
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => updateField('avatarAccent', option.value)}
                disabled={saving}
                className={cn(
                  'inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 disabled:cursor-not-allowed disabled:opacity-50',
                  selected
                    ? 'border-accent/50 bg-accent/10 text-foreground'
                    : 'border-border bg-surface-2/60 text-muted hover:border-border-strong hover:text-foreground',
                )}
              >
                <span
                  className={cn(
                    'flex h-4 w-4 items-center justify-center rounded-full',
                    option.swatch,
                  )}
                  aria-hidden="true"
                >
                  {selected && <Check className="h-2.5 w-2.5 text-white" />}
                </span>
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {formError && (
        <p
          role="alert"
          className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
        >
          {formError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
        {dirty && (
          <span className="mr-auto">
            <Badge variant="warning">Unsaved changes</Badge>
          </span>
        )}
        {dirty && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={resetForm}
            disabled={saving}
          >
            Discard
          </Button>
        )}
        <Button
          type="submit"
          size="sm"
          loading={saving}
          disabled={saving || (created && !dirty)}
        >
          {!saving &&
            (created ? (
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            ))}
          {created ? 'Save changes' : 'Create profile'}
        </Button>
      </div>
    </form>
  );
}
