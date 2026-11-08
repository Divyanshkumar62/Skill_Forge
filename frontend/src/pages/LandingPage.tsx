import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Swords,
  Sparkles,
  Zap,
  Target,
  Repeat,
  Trophy,
  Crown,
  Medal,
  Flame,
  ArrowRight,
  Check,
  TrendingUp,
  Dumbbell,
  Heart,
  Gauge,
} from 'lucide-react';
import { useAuth } from '../features/auth/store';

/* Status-window demo data — mirrors the in-app leveling system */
const STATUS_BARS = [
  { label: 'STR', value: 68, icon: Dumbbell, color: 'from-solo-glow to-solo-light' },
  { label: 'VIT', value: 54, icon: Heart, color: 'from-status-success to-solo-glow' },
  { label: 'AGI', value: 71, icon: Gauge, color: 'from-solo-purple to-solo-glow' },
  { label: 'INT', value: 83, icon: TrendingUp, color: 'from-rarity-legendary to-rarity-epic' },
];

const FEATURES = [
  {
    icon: Target,
    title: 'Goals',
    rarity: 'RARE',
    rarityClass: 'text-status-info border-status-info/40 bg-status-info/10',
    iconClass: 'from-status-info to-rarity-epic',
    desc: 'Break epic ambitions into quest lines you can actually finish.',
  },
  {
    icon: Repeat,
    title: 'Habits',
    rarity: 'EPIC',
    rarityClass: 'text-rarity-epic border-rarity-epic/40 bg-rarity-epic/10',
    iconClass: 'from-rarity-epic to-rarity-legendary',
    desc: 'Forge powerful abilities through daily consistency and streaks.',
  },
  {
    icon: Trophy,
    title: 'Rewards',
    rarity: 'LEGENDARY',
    rarityClass: 'text-rarity-legendary border-rarity-legendary/40 bg-rarity-legendary/10',
    iconClass: 'from-rarity-legendary to-rarity-mythic',
    desc: 'Earn treasure, XP unlocks, and rare drops for real progress.',
  },
  {
    icon: Medal,
    title: 'Badges',
    rarity: 'MYTHIC',
    rarityClass: 'text-rarity-mythic border-rarity-mythic/40 bg-rarity-mythic/10',
    iconClass: 'from-rarity-mythic to-rarity-divine',
    desc: 'Collect rare titles that mark your journey from Rank E upward.',
  },
];

const STEPS = [
  {
    icon: Swords,
    step: '01',
    title: 'Take on quests',
    desc: 'Turn goals, habits, and tasks into structured quest lines with rewards attached.',
  },
  {
    icon: Zap,
    step: '02',
    title: 'Earn XP',
    desc: 'Every completion feeds your power level — streaks multiply the gain.',
  },
  {
    icon: Trophy,
    step: '03',
    title: 'Forge your legend',
    desc: 'Level up, unlock badges, and climb the ranks at your own pace.',
  },
];

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGetStarted = () => {
    navigate('/register');
  };

  const handleLogin = () => {
    navigate('/login');
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-solo-shadow font-body text-white">
      {/* Backdrop: radial glows + faint system grid */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-grid-solo" />
        <div className="absolute -top-32 left-1/4 h-[28rem] w-[28rem] rounded-full bg-solo-glow/10 blur-3xl" />
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-solo-purple/10 blur-3xl" />
        <div className="absolute -bottom-24 left-0 h-80 w-80 rounded-full bg-solo-accent/20 blur-3xl" />
      </div>

      {/* Skip link for keyboard users */}
      <a
        href="#main"
        className="sr-only cursor-pointer focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-solo-secondary focus:px-4 focus:py-2 focus:text-solo-glow"
      >
        Skip to content
      </a>

      {/* Navigation */}
      <nav className="relative z-10 px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <a href="/" className="flex cursor-pointer items-center space-x-3" aria-label="Skill Forge home">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-solo-glow to-solo-purple shadow-lg shadow-solo-glow/25">
              <Swords className="h-5 w-5 text-white" strokeWidth={2.25} aria-hidden="true" />
            </span>
            <span className="font-display text-xl tracking-wide text-white">
              Skill<span className="text-solo-glow">Forge</span>
            </span>
          </a>
          <div className="flex items-center gap-2">
            <a
              href="#features"
              className="hidden cursor-pointer rounded-lg px-4 py-2 text-sm text-slate-300 transition-[color] duration-200 hover:text-white sm:block"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="hidden cursor-pointer rounded-lg px-4 py-2 text-sm text-slate-300 transition-[color] duration-200 hover:text-white sm:block"
            >
              How it works
            </a>
            <button
              onClick={handleLogin}
              className="cursor-pointer rounded-lg border border-solo-glow/30 bg-solo-accent/20 px-5 py-2 text-sm font-semibold text-solo-glow transition-[background-color,border-color,box-shadow] duration-200 hover:bg-solo-accent/40 hover:border-solo-glow/60 hover:shadow-md hover:shadow-solo-glow/20 active:scale-[0.96]"
            >
              Log in
            </button>
          </div>
        </div>
      </nav>

      <main id="main" className="relative z-10">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="mx-auto max-w-7xl px-6 pb-24 pt-10 lg:pb-32 lg:pt-16" aria-labelledby="hero-heading">
          <div className="grid items-center gap-16 lg:grid-cols-2">
            {/* Left: copy + CTAs */}
            <div className="text-center lg:text-left">
              <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-solo-glow/30 bg-solo-glow/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-solo-glow">
                <span
                  className="motion-safe:animate-power-pulse h-2 w-2 rounded-full bg-status-success"
                  aria-hidden="true"
                />
                System online
              </p>

              <h1 id="hero-heading" className="font-display text-5xl leading-[1.08] sm:text-6xl xl:text-7xl">
                <span className="block text-white">Level up</span>
                <span className="block bg-gradient-to-r from-solo-glow via-solo-purple to-rarity-legendary bg-clip-text text-transparent">
                  your life.
                </span>
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-lg text-slate-300 lg:mx-0">
                Skill Forge turns your goals, habits, and daily tasks into a real RPG.
                Take on quests, earn XP, and climb from Rank E toward{' '}
                <span className="font-semibold text-solo-glow">the rank you deserve.</span>
              </p>

              <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row lg:justify-start">
                <button
                  onClick={handleGetStarted}
                  className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-solo-glow to-solo-purple px-8 py-4 font-display text-base tracking-wide text-white shadow-lg shadow-solo-glow/25 transition-[transform,box-shadow] duration-200 hover:shadow-xl hover:shadow-solo-glow/40 active:scale-[0.96]"
                >
                  Begin your quest
                  <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                </button>
                <button
                  onClick={handleLogin}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-solo-glow/30 bg-solo-accent/20 px-8 py-4 font-display text-base tracking-wide text-solo-glow transition-[background-color,border-color,box-shadow] duration-200 hover:border-solo-glow hover:bg-solo-accent/40 hover:shadow-lg hover:shadow-solo-glow/20 active:scale-[0.96]"
                >
                  Continue journey
                </button>
              </div>

              {/* Stat strip */}
              <dl className="mt-12 flex items-start justify-center gap-10 lg:justify-start">
                {[
                  { value: 'SSS', label: 'Peak rank', color: 'text-rarity-legendary' },
                  { value: '∞', label: 'Potential', color: 'text-solo-glow' },
                  { value: '100%', label: 'Growth', color: 'text-solo-purple' },
                ].map((stat) => (
                  <div key={stat.label} className="text-center lg:text-left">
                    <dt className="sr-only">{stat.label}</dt>
                    <dd className={`font-display text-3xl tabular-nums ${stat.color}`}>{stat.value}</dd>
                    <dd className="mt-1 text-xs uppercase tracking-widest text-slate-400">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Right: system-window mockup */}
            <div className="relative mx-auto w-full max-w-md lg:max-w-none">
              <div className="relative rounded-2xl border border-solo-glow/25 bg-solo-primary/85 shadow-2xl shadow-solo-glow/10 backdrop-blur-sm">
                {/* Window header */}
                <div className="flex items-center justify-between border-b border-solo-glow/15 px-5 py-3.5">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.3em] text-solo-glow">
                    <Sparkles className="h-4 w-4" aria-hidden="true" strokeWidth={2.25} />
                    System
                  </span>
                  <span className="text-xs uppercase tracking-widest text-slate-500">Status</span>
                </div>

                <div className="space-y-5 p-5">
                  {/* Daily quest result */}
                  <div className="rounded-xl border border-solo-glow/15 bg-solo-secondary/60 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-white">Daily quest complete</p>
                        <p className="mt-0.5 text-xs text-slate-400">Deep Forge — Focus session · 3/3 tasks</p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-status-success/15 px-2.5 py-1 text-xs font-bold text-status-success">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={3} />
                        Clear
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
                      <span className="rounded bg-solo-glow/15 px-2 py-0.5 text-solo-glow">+48 XP</span>
                      <span className="rounded bg-rarity-legendary/15 px-2 py-0.5 text-rarity-legendary">+1 Streak</span>
                    </div>
                  </div>

                  {/* Attribute bars */}
                  <div className="space-y-2.5" role="img" aria-label="Character attributes: Strength 68, Vitality 54, Agility 71, Intelligence 83">
                    {STATUS_BARS.map((bar) => (
                      <div key={bar.label} className="flex items-center gap-3">
                        <bar.icon className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                        <span className="w-8 shrink-0 text-xs font-bold tracking-widest text-slate-300">{bar.label}</span>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-solo-secondary">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${bar.color}`}
                            style={{ width: `${bar.value}%` }}
                          />
                        </div>
                        <span className="w-8 shrink-0 text-right text-xs font-bold tabular-nums text-slate-300">{bar.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* XP bar */}
                  <div className="rounded-xl border border-solo-glow/15 bg-solo-secondary/60 p-4">
                    <div className="mb-2 flex items-center justify-between text-xs">
                      <span className="text-slate-400">Experience</span>
                      <span className="font-bold tabular-nums text-solo-glow">2,480 / 3,200 XP</span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-solo-primary">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-solo-glow via-solo-purple to-rarity-legendary"
                        style={{ width: '78%' }}
                        role="progressbar"
                        aria-valuenow={78}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Level 12 progress: 78 percent"
                      />
                    </div>
                    <p className="mt-2 text-xs text-slate-400">
                      Level 12 — <span className="font-semibold text-rarity-legendary">720 XP to next ascension</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Floating chips */}
              <div className="absolute -right-3 -top-4 flex items-center gap-2 rounded-xl border border-rarity-legendary/50 bg-solo-primary px-3.5 py-2 shadow-lg shadow-rarity-legendary/20 motion-safe:animate-float">
                <Crown className="h-4 w-4 text-rarity-legendary" aria-hidden="true" />
                <span className="text-xs font-bold text-rarity-legendary">Legendary +120 XP</span>
              </div>
              <div
                className="absolute -bottom-4 -left-3 flex items-center gap-2 rounded-xl border border-rarity-epic/50 bg-solo-primary px-3.5 py-2 shadow-lg shadow-solo-purple/20 motion-safe:animate-float"
                style={{ animationDelay: '1.5s' }}
              >
                <Flame className="h-4 w-4 text-rarity-epic" aria-hidden="true" />
                <span className="text-xs font-bold text-white">27-day streak</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────── */}
        <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-16" aria-labelledby="features-heading">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <h2 id="features-heading" className="font-display text-3xl sm:text-4xl">
              Forge every part of your life
            </h2>
            <p className="mt-4 text-lg text-slate-300">
              Four systems, one character sheet — everything you do feeds real progression.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, index) => (
              <article
                key={feature.title}
                className="group rounded-2xl border border-solo-glow/20 bg-solo-secondary/40 p-6 transition-[transform,background-color,box-shadow] duration-300 hover:-translate-y-1 hover:bg-solo-secondary/70 hover:shadow-xl hover:shadow-solo-glow/10 motion-safe:animate-fade-in"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div
                  className={`mb-5 inline-flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br ${feature.iconClass} shadow-lg`}
                >
                  <feature.icon className="h-7 w-7 text-white" aria-hidden="true" strokeWidth={2} />
                </div>
                <h3 className="font-display text-lg">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{feature.desc}</p>
                <span className={`mt-4 inline-block rounded-md border px-2 py-0.5 text-[11px] font-bold tracking-widest ${feature.rarityClass}`}>
                  {feature.rarity}
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* ── How it works ─────────────────────────────────────── */}
        <section id="how-it-works" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-16" aria-labelledby="how-heading">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <h2 id="how-heading" className="font-display text-3xl sm:text-4xl">
              How the system works
            </h2>
            <p className="mt-4 text-lg text-slate-300">
              Three steps between you and the Shadow Monarch of your own routine.
            </p>
          </div>

          <ol className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.step} className="relative">
                <div className="h-full rounded-2xl border border-solo-glow/20 bg-solo-secondary/40 p-6 transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-solo-glow/10 motion-safe:animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                  <div className="mb-5 flex items-center justify-between">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-solo-glow/25 bg-solo-glow/10">
                      <step.icon className="h-6 w-6 text-solo-glow" aria-hidden="true" />
                    </span>
                    <span className="font-display text-4xl text-solo-glow/15">{step.step}</span>
                  </div>
                  <h3 className="font-display text-lg">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* ── Footer CTA ───────────────────────────────────────── */}
        <section className="relative border-t border-solo-glow/15 bg-gradient-to-r from-solo-shadow via-solo-secondary to-solo-shadow" aria-labelledby="cta-heading">
          <div className="mx-auto max-w-4xl px-6 py-20 text-center">
            <h2 id="cta-heading" className="font-display text-3xl sm:text-4xl">
              Ready to become the <span className="text-solo-glow">Shadow Monarch</span> of your own life?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
              Your path from Rank E starts with one quest. The system is waiting.
            </p>
            <button
              onClick={handleGetStarted}
              className="group mt-8 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-r from-solo-glow to-solo-purple px-10 py-4 font-display text-lg tracking-wide text-white shadow-lg shadow-solo-glow/25 transition-[transform,box-shadow] duration-200 hover:shadow-xl hover:shadow-solo-glow/40"
            >
              Arise, Shadow
              <Zap className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-solo-glow/10 px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="flex items-center gap-2 text-sm text-slate-400">
            <Swords className="h-4 w-4 text-solo-glow" aria-hidden="true" />
            <span className="font-display tracking-wide text-slate-300">Skill Forge</span>
          </span>
          <p className="text-sm text-slate-400">Forge your legend — one quest at a time.</p>
          <p className="text-sm text-slate-500">© 2026 Skill Forge</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
