import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail,
  MapPin,
  ShieldCheck,
  Trophy,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { Badge, Modal } from '../../components/ui';
import { useAuth } from '../auth/store';
import { useRewards } from '../rewards/store';
import { FRAME_RING_CLASS, TITLE_LABELS } from '../../lib/cosmetics';
import { cn } from '../../lib/cn';
import {
  formatProfileDate,
  getAvatarAccentTile,
  getInitials,
  getProfileStrength,
  normalizeUserProfile,
} from '../../lib/profile';
import ProfilePanel from './ProfilePanel';
import ProgressPanel from './ProgressPanel';
import AccountPanel from './AccountPanel';

type ProfileTab = 'profile' | 'progress' | 'account';

interface TabDefinition {
  id: ProfileTab;
  label: string;
  icon: LucideIcon;
}

const TABS: TabDefinition[] = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'progress', label: 'Progress', icon: Trophy },
  { id: 'account', label: 'Account', icon: ShieldCheck },
];

function StrengthRing({ pct, missing }: { pct: number; missing: string[] }) {
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - pct / 100);
  return (
    <div
      className="flex shrink-0 flex-col items-center gap-1.5"
      title={
        missing.length === 0
          ? 'Every profile detail is filled in.'
          : `Missing: ${missing.join(', ')}`
      }
    >
      <div className="relative h-[68px] w-[68px]">
        <svg
          viewBox="0 0 64 64"
          className="h-full w-full -rotate-90"
          role="img"
          aria-label={`Profile strength ${pct}%`}
        >
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            strokeWidth="5"
            style={{ stroke: 'rgb(var(--surface-3))' }}
          />
          <circle
            cx="32"
            cy="32"
            r={radius}
            fill="none"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-[stroke-dashoffset] duration-500 ease-out"
            style={{ stroke: pct === 100 ? 'rgb(var(--success))' : 'rgb(var(--accent))' }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold tabular-nums text-foreground">
          {pct}%
        </span>
      </div>
    </div>
  );
}

export interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: ProfileTab;
}

export default function ProfileModal({
  open,
  onClose,
  initialTab = 'profile',
}: ProfileModalProps) {
  const navigate = useNavigate();
  const user = useAuth((state) => state.user);
  const shop = useRewards((state) => state.shop);
  const equipped = shop?.equipped;
  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab);

  useEffect(() => {
    if (open) setActiveTab(initialTab);
  }, [open, initialTab]);

  const profile = normalizeUserProfile(user?.profile);
  const strength = useMemo(
    () => getProfileStrength(user?.name, profile),
    [user?.name, profile],
  );

  const initials = getInitials(user?.name);
  const accentTile = getAvatarAccentTile(profile.avatarAccent);
  const frameClass = equipped?.frame
    ? FRAME_RING_CLASS[equipped.frame] ?? ''
    : '';
  const equippedTitle = equipped?.title
    ? shop?.catalog.find((item) => item.slug === equipped.title)?.effect ??
      TITLE_LABELS[equipped.title] ??
      null
    : null;

  const joinedLabel = formatProfileDate(user?.joinedAt);

  const handleNavigate = (path: string) => {
    onClose();
    navigate(path);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="xl"
      title="Profile"
      description="Your details, progress, and account."
      bodyClassName="max-h-[min(82vh,760px)] overflow-y-auto overscroll-contain"
    >
      {open && (
        <>
          {/* Compact identity header */}
          <div className="flex flex-col gap-4 border-b border-border bg-surface-2/30 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
            <span
              className={cn(
                'flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-semibold',
                accentTile,
                frameClass,
              )}
              aria-hidden="true"
            >
              {initials}
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate font-display text-lg font-semibold leading-tight text-foreground">
                  {user?.name || 'Your profile'}
                </h3>
                {equippedTitle && (
                  <Badge variant="gold">{equippedTitle}</Badge>
                )}
              </div>

              <p
                className={cn(
                  'mt-1 truncate text-sm',
                  profile.headline
                    ? 'text-foreground-secondary'
                    : 'text-muted-dim',
                )}
              >
                {profile.headline || 'No headline yet.'}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                {user?.email && (
                  <span className="inline-flex min-w-0 items-center gap-1">
                    <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{user.email}</span>
                  </span>
                )}
                {profile.location && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {profile.location}
                  </span>
                )}
                {joinedLabel && <span>Joined {joinedLabel}</span>}
              </div>
            </div>

            <StrengthRing pct={strength.pct} missing={strength.missing} />
          </div>

          {/* Section tabs */}
          <div
            role="tablist"
            aria-label="Profile sections"
            className="grid grid-cols-3 gap-1 border-b border-border bg-surface px-3 py-2 sm:px-5"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`profile-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls={`profile-panel-${tab.id}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActiveTab(tab.id)}
                  onKeyDown={(event) => {
                    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
                    event.preventDefault();
                    const index = TABS.findIndex((item) => item.id === tab.id);
                    const nextIndex =
                      event.key === 'ArrowRight'
                        ? (index + 1) % TABS.length
                        : (index - 1 + TABS.length) % TABS.length;
                    const next = TABS[nextIndex];
                    setActiveTab(next.id);
                    document
                      .getElementById(`profile-tab-${next.id}`)
                      ?.focus();
                  }}
                  className={cn(
                    'inline-flex h-10 min-w-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 sm:gap-2 sm:px-3',
                    selected
                      ? 'bg-accent/15 text-foreground'
                      : 'text-muted hover:bg-surface-2 hover:text-foreground',
                  )}
                >
                  <Icon
                    className={cn(
                      'hidden h-4 w-4 shrink-0 sm:block',
                      selected ? 'text-accent-bright' : 'text-muted-dim',
                    )}
                    aria-hidden="true"
                  />
                  <span className="truncate">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active section */}
          <div
            role="tabpanel"
            id={`profile-panel-${activeTab}`}
            aria-labelledby={`profile-tab-${activeTab}`}
            className="px-5 py-5 sm:px-6"
          >
            {activeTab === 'profile' && <ProfilePanel />}
            {activeTab === 'progress' && (
              <ProgressPanel onNavigate={handleNavigate} />
            )}
            {activeTab === 'account' && <AccountPanel />}
          </div>
        </>
      )}
    </Modal>
  );
}
