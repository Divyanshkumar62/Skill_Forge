import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Check,
  Flame,
  Repeat2,
  Sparkles,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
}

const HIGHLIGHTS = [
  { icon: Target, text: 'Break big goals into milestones you can actually finish.' },
  { icon: Repeat2, text: 'Stack small habits into routines and steady streaks.' },
  { icon: Zap, text: 'Earn XP for every win and watch your level climb.' },
  { icon: Award, text: 'Unlock badges and rewards that mark real progress.' },
];

const MINI_CARDS = [
  { icon: Flame, label: '27 day streak', tone: 'border-gold/30 bg-gold/10 text-gold' },
  { icon: Trophy, label: 'Badge unlocked', tone: 'border-accent/30 bg-accent/10 text-accent-bright' },
];

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      {/* Ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute inset-0 bg-grid-solo opacity-60" />
        <div className="sf-orb absolute -top-48 left-1/2 h-[30rem] w-[48rem] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgb(var(--accent)/0.2),transparent_65%)] blur-2xl" />
        <div className="sf-orb absolute bottom-[-14rem] right-[-10rem] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle_at_center,rgb(var(--secondary)/0.14),transparent_68%)] blur-2xl [animation-delay:-6s]" />
        <div className="sf-orb absolute bottom-[-10rem] left-[-10rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle_at_center,rgb(var(--tertiary)/0.1),transparent_68%)] blur-2xl [animation-delay:-10s]" />
      </div>

      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link
          to="/"
          aria-label="Skill Forge home"
          className="flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-white"
            aria-hidden="true"
          >
            <Flame className="h-4 w-4" />
          </span>
          <span className="font-display text-base font-semibold tracking-tight text-foreground">
            Skill Forge
          </span>
        </Link>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to home
        </Link>
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
        <div className="grid w-full max-w-5xl items-center gap-10 lg:grid-cols-2 lg:gap-16">
          {/* Left: brand pitch */}
          <section className="hidden lg:block" aria-label="About Skill Forge">
            <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1 text-2xs font-semibold uppercase tracking-wider text-accent-bright">
              <span
                className="h-1.5 w-1.5 rounded-full bg-accent-bright shadow-[0_0_10px_rgb(var(--accent-bright)/0.9)]"
                aria-hidden="true"
              />
              Progress, gamified
            </p>
            <h2 className="font-display text-4xl font-semibold leading-[1.08] tracking-tight text-foreground">
              Turn daily habits into
              <span className="block bg-gradient-to-r from-accent-bright via-accent-bright to-secondary-bright bg-clip-text text-transparent">
                visible progress.
              </span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Skill Forge gives your goals, habits, and tasks a real progression system — so
              discipline feels less like a chore and more like leveling up.
            </p>

            <ul className="mt-8 space-y-3.5">
              {HIGHLIGHTS.map((item) => (
                <li key={item.text} className="flex items-start gap-3">
                  <span
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-accent-bright"
                    aria-hidden="true"
                  >
                    <item.icon className="h-4 w-4" />
                  </span>
                  <span className="pt-1.5 text-sm text-foreground-secondary">{item.text}</span>
                </li>
              ))}
            </ul>

            {/* Floating preview chips */}
            <div className="relative mt-9 h-16" aria-hidden="true">
              {MINI_CARDS.map((card, index) => (
                <div
                  key={card.label}
                  className={`absolute flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold shadow-card backdrop-blur-sm ${
                    card.tone
                  } ${index === 0 ? 'sf-float left-0 top-1' : 'sf-float-delayed left-40 top-6'}`}
                >
                  <card.icon className="h-3.5 w-3.5" />
                  {card.label}
                </div>
              ))}
              <span className="sf-float-delayed absolute right-2 top-0 inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-medium text-muted shadow-card [animation-delay:-2s]">
                <Sparkles className="h-3.5 w-3.5 text-accent-bright" />
                Perfect day!
              </span>
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-muted shadow-card">
              <Check className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
              Free to start. No credit card required.
            </div>
          </section>

          {/* Right: form card */}
          <section className="mx-auto w-full max-w-md lg:mx-0 lg:justify-self-end">
            <p className="mb-5 text-center text-sm text-muted lg:hidden">
              Goals, habit stack, tasks, XP, badges, and rewards — in one place.
            </p>
            <div className="sf-card sf-sweep rounded-2xl border border-border bg-surface p-6 shadow-card sm:p-8">
              <div className="mb-6">
                <h1 className="font-display text-2xl font-semibold tracking-tight text-foreground">
                  {title}
                </h1>
                {subtitle && <p className="mt-1.5 text-sm text-muted">{subtitle}</p>}
              </div>
              {children}
            </div>
          </section>
        </div>
      </main>

      <footer className="relative z-10 px-4 py-5 text-center text-xs text-muted-dim">
        © 2026 Skill Forge · Forge your routine, one day at a time.
      </footer>
    </div>
  );
}
