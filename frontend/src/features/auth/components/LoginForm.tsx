import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, LogIn } from 'lucide-react';
import { Button, Field, Input } from '../../../components/ui';
import { isDemoMode } from '../../../lib/demo';
import type { EquippedCosmetics } from '../types';
import type { UserProfile } from '../../../lib/profile';

export interface AuthUserPayload {
  id?: string;
  _id?: string;
  name: string;
  email: string;
  xp: number;
  level: number;
  coins?: number;
  currentStreak?: number;
  longestStreak?: number;
  streakFreezes?: number;
  xpBoosts?: number;
  lastActivityDate?: string;
  joinedAt?: string | null;
  profile?: UserProfile | null;
  profileComplete?: boolean;
  equipped?: Partial<EquippedCosmetics>;
  token: string;
  badges?: unknown[];
}

interface LoginFormProps {
  onSuccess?: (userData: AuthUserPayload) => void;
}

interface ApiErrorShape {
  response?: { data?: { message?: string } };
  message?: string;
}

const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    general?: string;
  }>({});

  const validateForm = () => {
    const nextErrors: { email?: string; password?: string } = {};

    if (!formData.email.trim()) {
      nextErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      nextErrors.email = 'Enter a valid email address';
    }

    if (!formData.password) {
      nextErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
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
      const response = await import('../../../features/auth/api').then((m) =>
        m.loginRequest({
          email: formData.email.trim(),
          password: formData.password,
        }),
      );
      const userData = response.data as AuthUserPayload;

      onSuccess?.(userData);
      navigate('/dashboard');
    } catch (error: unknown) {
      const err = error as ApiErrorShape;
      setErrors({
        general:
          err.response?.data?.message || err.message || 'Login failed. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange =
    (field: 'email' | 'password') => (event: React.ChangeEvent<HTMLInputElement>) => {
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
            Any valid email and a 6+ character password will sign you in.
          </p>
          <button
            type="button"
            onClick={() => setFormData({ email: 'demo@skillforge.app', password: 'demo1234' })}
            className="shrink-0 cursor-pointer self-start rounded-md border border-border-strong bg-surface-3 px-2.5 py-1 font-medium text-foreground-secondary transition-colors duration-150 hover:border-accent/50 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 sm:self-auto"
          >
            Fill demo login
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

      <Field label="Email" htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          value={formData.email}
          onChange={handleInputChange('email')}
          placeholder="you@example.com"
          autoComplete="email"
          disabled={loading}
          invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'email-error' : undefined}
        />
      </Field>

      <Field label="Password" htmlFor="password" error={errors.password}>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            value={formData.password}
            onChange={handleInputChange('password')}
            placeholder="Enter your password"
            autoComplete="current-password"
            disabled={loading}
            invalid={Boolean(errors.password)}
            aria-describedby={errors.password ? 'password-error' : undefined}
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

      <Button type="submit" className="mt-2 w-full" loading={loading}>
        {!loading && <LogIn className="h-4 w-4" aria-hidden="true" />}
        {loading ? 'Signing in…' : 'Log in'}
      </Button>

      <p className="pt-1 text-center text-sm text-muted">
        New to Skill Forge?{' '}
        <Link
          to="/register"
          className="font-medium text-accent-bright underline-offset-4 transition-colors hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
        >
          Create an account
        </Link>
      </p>
    </form>
  );
};

export default LoginForm;
