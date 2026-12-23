import { useState, type FormEvent } from 'react';
import {
  CalendarDays,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Badge, Button, Field, Input } from '../../components/ui';
import { useAuth } from '../auth/store';
import { useProfile } from './store';
import PreferencesPanel from './PreferencesPanel';
import { toast } from '../../lib/toast';
import {
  STRONG_PASSWORD_PATTERN,
  formatProfileDate,
} from '../../lib/profile';

interface PasswordFormState {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

type PasswordField = keyof PasswordFormState;
type PasswordErrors = Partial<Record<PasswordField, string>>;

const EMPTY_FORM: PasswordFormState = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const STRENGTH_LABEL = ['', 'Weak', 'Fair', 'Good', 'Strong'] as const;
const STRENGTH_TONE = [
  'bg-surface-3',
  'bg-danger',
  'bg-warning',
  'bg-accent',
  'bg-success',
] as const;
const STRENGTH_TEXT = [
  'text-muted-dim',
  'text-danger',
  'text-warning',
  'text-accent-bright',
  'text-success',
] as const;

function getPasswordStrength(password: string): 0 | 1 | 2 | 3 | 4 {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[@$!%*?&]/.test(password) && password.length >= 10) score += 1;
  return Math.min(score, 4) as 0 | 1 | 2 | 3 | 4;
}

function validatePassword(values: PasswordFormState): PasswordErrors {
  const errors: PasswordErrors = {};
  if (!values.currentPassword) {
    errors.currentPassword = 'Enter your current password.';
  }
  const next = values.newPassword;
  if (!next) {
    errors.newPassword = 'Enter a new password.';
  } else if (next.length < 8) {
    errors.newPassword = 'New password must be at least 8 characters long.';
  } else if (next.length > 128) {
    errors.newPassword = 'New password must be less than 128 characters.';
  } else if (!STRONG_PASSWORD_PATTERN.test(next)) {
    errors.newPassword =
      'Use at least one lowercase letter, one uppercase letter, one number, and one special character (@$!%*?&).';
  } else if (next === values.currentPassword) {
    errors.newPassword =
      'New password must be different from your current password.';
  }
  if (!values.confirmPassword) {
    errors.confirmPassword = 'Confirm your new password.';
  } else if (values.confirmPassword !== next) {
    errors.confirmPassword = "Passwords don't match.";
  }
  return errors;
}

export default function AccountPanel() {
  const user = useAuth((state) => state.user);
  const changePassword = useProfile((state) => state.changePassword);
  const changingPassword = useProfile((state) => state.changingPassword);

  const [form, setForm] = useState<PasswordFormState>(EMPTY_FORM);
  const [errors, setErrors] = useState<PasswordErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const strength = getPasswordStrength(form.newPassword);

  const updateField = (field: PasswordField, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    if (formError) setFormError(null);
    if (errors[field]) {
      setErrors((current) => ({ ...current, [field]: undefined }));
    }
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validatePassword(form);
    setErrors(nextErrors);
    setFormError(null);
    if (Object.keys(nextErrors).length > 0) return;

    const result = await changePassword({
      currentPassword: form.currentPassword,
      newPassword: form.newPassword,
    });
    if (result.ok) {
      setForm(EMPTY_FORM);
      setErrors({});
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      toast.success(
        'Password updated',
        'Use your new password the next time you sign in.',
      );
    } else {
      setFormError(result.error ?? "Couldn't update your password.");
    }
  };

  const joinedLabel = formatProfileDate(user?.joinedAt);

  return (
    <div className="space-y-6">
      {/* Account details */}
      <section aria-label="Account details" className="space-y-3">
        <div>
          <h3 className="flex items-center gap-2 font-display text-base font-semibold leading-snug text-foreground">
            <ShieldCheck className="h-4 w-4 text-accent-bright" aria-hidden="true" />
            Account
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-muted">
            The essentials tied to your sign-in. Your profile details live in
            the Profile tab.
          </p>
        </div>

        <dl className="grid gap-2.5 sm:grid-cols-2">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2/40 px-4 py-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-3 text-muted"
              aria-hidden="true"
            >
              <Mail className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-2xs uppercase tracking-wider text-muted-dim">
                Email address
              </dt>
              <dd className="mt-0.5 truncate text-sm font-medium text-foreground">
                {user?.email || '—'}
              </dd>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface-2/40 px-4 py-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-3 text-muted"
              aria-hidden="true"
            >
              <CalendarDays className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <dt className="text-2xs uppercase tracking-wider text-muted-dim">
                Member since
              </dt>
              <dd className="mt-0.5 truncate text-sm font-medium text-foreground">
                {joinedLabel || '—'}
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* Password */}
      <section
        aria-label="Change password"
        className="space-y-4 rounded-xl border border-border bg-surface-2/30 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 font-display text-base font-semibold leading-snug text-foreground">
              <KeyRound className="h-4 w-4 text-accent-bright" aria-hidden="true" />
              Change password
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-muted">
              Confirm your current password, then choose a new one. At least 8
              characters with upper, lower, number, and special character
              (&nbsp;@$!%*?&&nbsp;).
            </p>
          </div>
          <Badge variant="neutral">Private</Badge>
        </div>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          noValidate
          className="space-y-4"
        >
          <Field
            label="Current password"
            htmlFor="account-current-password"
            required
            error={errors.currentPassword}
          >
            <div className="relative">
              <Input
                id="account-current-password"
                name="currentPassword"
                type={showCurrent ? 'text' : 'password'}
                value={form.currentPassword}
                onChange={(event) =>
                  updateField('currentPassword', event.target.value)
                }
                placeholder="Enter your current password"
                autoComplete="current-password"
                className="pr-10"
                invalid={Boolean(errors.currentPassword)}
                disabled={changingPassword}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((value) => !value)}
                aria-label={
                  showCurrent ? 'Hide current password' : 'Show current password'
                }
                className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
              >
                {showCurrent ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="New password"
              htmlFor="account-new-password"
              required
              error={errors.newPassword}
            >
              <div className="relative">
                <Input
                  id="account-new-password"
                  name="newPassword"
                  type={showNew ? 'text' : 'password'}
                  value={form.newPassword}
                  onChange={(event) =>
                    updateField('newPassword', event.target.value)
                  }
                  placeholder="Choose a strong password"
                  autoComplete="new-password"
                  className="pr-10"
                  invalid={Boolean(errors.newPassword)}
                  disabled={changingPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowNew((value) => !value)}
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                  className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
                >
                  {showNew ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>

            <Field
              label="Confirm new password"
              htmlFor="account-confirm-password"
              required
              error={errors.confirmPassword}
            >
              <div className="relative">
                <Input
                  id="account-confirm-password"
                  name="confirmPassword"
                  type={showConfirm ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(event) =>
                    updateField('confirmPassword', event.target.value)
                  }
                  placeholder="Re-enter the new password"
                  autoComplete="new-password"
                  className="pr-10"
                  invalid={Boolean(errors.confirmPassword)}
                  disabled={changingPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm((value) => !value)}
                  aria-label={
                    showConfirm ? 'Hide confirmed password' : 'Show confirmed password'
                  }
                  className="absolute right-1.5 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted transition-colors duration-150 hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
                >
                  {showConfirm ? (
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Eye className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>
            </Field>
          </div>

          {form.newPassword && (
            <div className="space-y-1.5">
              <div className="flex gap-1.5" aria-hidden="true">
                {[0, 1, 2, 3].map((index) => (
                  <span
                    key={index}
                    className={
                      'h-1 flex-1 rounded-full transition-colors duration-150 ' +
                      (index < strength
                        ? STRENGTH_TONE[strength]
                        : 'bg-surface-3')
                    }
                  />
                ))}
              </div>
              <p
                className={
                  'text-2xs font-medium ' +
                  (strength > 0 ? STRENGTH_TEXT[strength] : 'text-muted-dim')
                }
              >
                Password strength: {STRENGTH_LABEL[strength] || '—'}
              </p>
            </div>
          )}

          <p className="flex items-start gap-2 text-2xs leading-relaxed text-muted-dim">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Password rules: 8–128 characters, at least one uppercase letter, one
            lowercase letter, one number, and one of @$!%*?&.
          </p>

          {formError && (
            <p
              role="alert"
              className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-xs text-danger"
            >
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 border-t border-border pt-4">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setForm(EMPTY_FORM);
                setErrors({});
                setFormError(null);
              }}
              disabled={changingPassword}
            >
              Clear
            </Button>
            <Button
              type="submit"
              size="sm"
              loading={changingPassword}
              disabled={changingPassword}
            >
              {!changingPassword && (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              Update password
            </Button>
          </div>
        </form>
      </section>

      {/* Notification preferences */}
      <div className="border-t border-border pt-6">
        <PreferencesPanel />
      </div>
    </div>
  );
}
