import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, UserPlus } from 'lucide-react';
import { Button, Field, Input } from '../../../components/ui';
import { cn } from '../../../lib/cn';
import { isDemoMode } from '../../../lib/demo';

interface RegisterFormProps {
  onSuccess?: () => void;
}

type RegisterField = 'name' | 'email' | 'password' | 'confirmPassword';

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

interface ApiErrorShape {
  response?: { data?: { message?: string } };
  message?: string;
}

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

function getPasswordStrength(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onSuccess }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<RegisterErrors>({});

  const strength = getPasswordStrength(formData.password);

  const validateForm = () => {
    const nextErrors: RegisterErrors = {};

    if (!formData.name.trim()) nextErrors.name = 'Name is required';
    if (!formData.email.trim() || !/\S+@\S+\.\S+/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!formData.password || formData.password.length < 8) {
      nextErrors.password = 'Use at least 8 characters';
    }
    if (formData.password !== formData.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setErrors({});

    try {
      await import('../../../features/auth/api').then((m) =>
        m.registerRequest({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
        }),
      );

      onSuccess?.();
      navigate('/login');
    } catch (error: unknown) {
      const err = error as ApiErrorShape;
      setErrors({
        general:
          err.response?.data?.message ||
          err.message ||
          'Registration failed. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange =
    (field: RegisterField) => (event: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev) => ({ ...prev, [field]: event.target.value }));
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {isDemoMode && (
        <div className="flex flex-col gap-2 rounded-lg border border-border bg-surface-2/60 px-3 py-2.5 text-xs leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-medium text-foreground-secondary">Demo mode is on.</span>{' '}
            Use any valid email and an 8+ character password.
          </p>
          <button
            type="button"
            onClick={() =>
              setFormData({
                name: 'Alex Morgan',
                email: 'demo@skillforge.app',
                password: 'demo1234',
                confirmPassword: 'demo1234',
              })
            }
            className="shrink-0 cursor-pointer self-start rounded-md border border-border-strong bg-surface-3 px-2.5 py-1 font-medium text-foreground-secondary transition-colors duration-150 hover:border-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 sm:self-auto"
          >
            Fill demo details
          </button>
        </div>
      )}

      {errors.general && (
        <div
          role="alert"
          aria-live="polite"
          className="flex items-start gap-2.5 rounded-lg border border-danger/30 bg-danger/10 px-3.5 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{errors.general}</span>
        </div>
      )}

      <Field label="Name" htmlFor="register-name" error={errors.name}>
        <Input
          id="register-name"
          type="text"
          value={formData.name}
          onChange={handleInputChange('name')}
          placeholder="Your name"
          autoComplete="name"
          disabled={loading}
          invalid={Boolean(errors.name)}
        />
      </Field>

      <Field label="Email" htmlFor="register-email" error={errors.email}>
        <Input
          id="register-email"
          type="email"
          value={formData.email}
          onChange={handleInputChange('email')}
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
          invalid={Boolean(errors.email)}
        />
      </Field>

      <Field label="Password" htmlFor="register-password" error={errors.password}>
        <div className="relative">
          <Input
            id="register-password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleInputChange('password')}
            placeholder="At least 8 characters"
            autoComplete="new-password"
            disabled={loading}
            invalid={Boolean(errors.password)}
            className="pr-10"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            className="absolute right-1 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-dim transition-colors duration-150 hover:bg-surface-3 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            disabled={loading}
          >
            {showPassword ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </Field>

      {formData.password && (
        <div className="-mt-1">
          <div className="flex items-center gap-1" aria-hidden="true">
            {[0, 1, 2, 3].map((index) => (
              <span
                key={index}
                className={cn(
                  'h-1 flex-1 rounded-full transition-colors duration-200',
                  index < strength ? STRENGTH_TONE[strength] : 'bg-surface-3',
                )}
              />
            ))}
          </div>
          <p className="mt-1.5 text-xs text-muted" aria-live="polite">
            Password strength:{' '}
            <span className={cn('font-medium', STRENGTH_TEXT[strength])}>
              {STRENGTH_LABEL[strength] || 'Too short'}
            </span>
          </p>
        </div>
      )}

      <Field
        label="Confirm password"
        htmlFor="register-confirm-password"
        error={errors.confirmPassword}
      >
        <Input
          id="register-confirm-password"
          type={showPassword ? 'text' : 'password'}
          value={formData.confirmPassword}
          onChange={handleInputChange('confirmPassword')}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          disabled={loading}
          invalid={Boolean(errors.confirmPassword)}
        />
      </Field>

      <Button type="submit" className="mt-2 w-full" loading={loading}>
        {!loading && <UserPlus className="h-4 w-4" aria-hidden="true" />}
        {loading ? 'Creating account…' : 'Create account'}
      </Button>

      <p className="pt-1 text-center text-sm text-muted">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-accent-bright underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
        >
          Log in
        </Link>
      </p>
    </form>
  );
};

export default RegisterForm;
