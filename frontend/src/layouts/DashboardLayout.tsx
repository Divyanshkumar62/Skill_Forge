import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Award,
  Bell,
  CheckSquare,
  Coins,
  Flame,
  Gift,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Repeat2,
  Target,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "../features/auth/store";
import { useGamification } from "../features/gamification/store";
import { useNotifications } from "../features/notifications/store";
import { useRewards } from "../features/rewards/store";
import NotificationBell from "../components/notifications/NotificationBell";
import ProfileModal from "../features/profile/ProfileModal";
import { isDemoMode } from "../lib/demo";
import { cn } from "../lib/cn";
import { FRAME_RING_CLASS, TITLE_LABELS } from "../lib/cosmetics";
import { getAvatarAccentTile } from "../lib/profile";
import { getLevelProgress } from "../lib/xp";

interface NavItem {
  to: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
      { to: "/habits", label: "Habits", icon: Repeat2 },
      { to: "/tasks", label: "Tasks", icon: CheckSquare },
      { to: "/goals", label: "Goals", icon: Target },
    ],
  },
  {
    label: "Progress",
    items: [
      { to: "/badges", label: "Badges", icon: Award },
      { to: "/rewards", label: "Rewards", icon: Gift },
      { to: "/notifications", label: "Notifications", icon: Bell },
    ],
  },
];

const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/habits": "Habits",
  "/tasks": "Tasks",
  "/goals": "Goals",
  "/badges": "Badges",
  "/rewards": "Rewards",
  "/notifications": "Notifications",
};

const SIDEBAR_STORAGE_KEY = "sf-sidebar-expanded";

function getInitialSidebarState(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getInitials(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return (parts[0][0] + (parts[1]?.[0] ?? "")).toUpperCase();
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const logout = useAuth((s) => s.logout);
  const user = useAuth((s) => s.user);
  const navigate = useNavigate();
  const location = useLocation();
  const { xp, level, coins } = useGamification();
  const shop = useRewards((state) => state.shop);
  const fetchShop = useRewards((state) => state.fetchShop);
  const unreadCount = useNotifications((state) =>
    state.notifications.reduce((count, item) => count + (item.read ? 0 : 1), 0),
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  // Collapsed by default; persisted so the choice sticks.
  const [isExpanded, setIsExpanded] = useState<boolean>(getInitialSidebarState);

  const pageTitle = PAGE_TITLES[location.pathname] ?? "Skill Forge";
  const initials = getInitials(user?.name);
  const accentTile = getAvatarAccentTile(user?.profile?.avatarAccent);
  const equipped = shop?.equipped;
  const frameClass = equipped?.frame
    ? FRAME_RING_CLASS[equipped.frame] ?? ""
    : "";
  const equippedTitle = equipped?.title
    ? shop?.catalog.find((item) => item.slug === equipped.title)?.effect ??
      TITLE_LABELS[equipped.title] ??
      null
    : null;

  // Level progress within the shared threshold curve.
  const xpProgress = getLevelProgress(xp);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(isExpanded));
    } catch {
      // ignore storage errors
    }
  }, [isExpanded]);

  // Load the reward loadout so equipped cosmetics apply across the workspace.
  useEffect(() => {
    void fetchShop();
  }, [fetchShop]);

  // Mirror the theme on <html> so portaled UI (toasts, tooltips) uses it too.
  useEffect(() => {
    const root = document.documentElement;
    if (equipped?.theme) root.setAttribute("data-sf-theme", equipped.theme);
    else root.removeAttribute("data-sf-theme");
    return () => {
      root.removeAttribute("data-sf-theme");
    };
  }, [equipped?.theme]);

  // Sync persisted demo/user stats into the gamification store once per session.
  useEffect(() => {
    if (!user) return;
    const g = useGamification.getState();
    if (g.xp === 0 && user.xp > 0) g.setXp(user.xp);
    if (g.level === 1 && user.level > 1) g.setLevel(user.level);
    if (g.coins === 0 && (user.coins ?? 0) > 0) g.setCoins(user.coins ?? 0);
    if (g.streak.current === 0 && (user.currentStreak || user.longestStreak)) {
      g.setStreak({
        current: user.currentStreak ?? 0,
        longest: user.longestStreak ?? 0,
        lastUpdated: user.lastActivityDate || new Date().toISOString(),
      });
    }
  }, [user]);

  // Close the mobile drawer on navigation
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Esc closes the mobile drawer; lock body scroll while it is open
  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const openProfile = () => {
    setIsMobileMenuOpen(false);
    setProfileModalOpen(true);
  };

  const handleLogout = () => {
    setProfileModalOpen(false);
    logout();
    navigate("/login");
  };

  return (
    <div
      className="flex min-h-screen bg-background text-foreground"
      data-sf-theme={equipped?.theme ?? undefined}
      data-sf-backdrop={equipped?.backdrop ?? undefined}
    >
      <span className="sf-backdrop-fx" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-surface-2 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-foreground"
      >
        Skip to content
      </a>

      {/* Mobile drawer overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={closeMobileMenu}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        id="app-sidebar"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-surface transition-[width,transform] duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          isExpanded ? "lg:w-64" : "lg:w-[68px]",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        {/* Brand */}
        <div
          className={cn(
            "flex h-14 shrink-0 items-center justify-between border-b border-border px-4",
            !isExpanded && "lg:justify-center lg:px-0",
          )}
        >
          <Link
            to={user ? "/dashboard" : "/"}
            aria-label="Skill Forge home"
            className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
          >
            <span
              className="sf-brand-mark flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent text-white"
              aria-hidden="true"
            >
              <Flame className="h-4 w-4" />
            </span>
            <span
              className={cn(
                "font-display text-base font-semibold tracking-tight text-foreground",
                !isExpanded && "lg:hidden",
              )}
            >
              Skill Forge
            </span>
          </Link>
          <button
            type="button"
            onClick={closeMobileMenu}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav
          className={cn(
            "flex-1 px-3 py-4",
            isExpanded ? "overflow-y-auto" : "overflow-y-auto lg:overflow-visible",
          )}
          aria-label="Main navigation"
        >
          {NAV_GROUPS.map((group, groupIndex) => (
            <div
              key={group.label}
              className={cn(
                "mb-5 last:mb-0",
                !isExpanded &&
                  groupIndex > 0 &&
                  "lg:border-t lg:border-border lg:pt-4",
              )}
            >
              <p
                className={cn(
                  "mb-1.5 px-3 text-2xs font-semibold uppercase tracking-wider text-muted-dim",
                  !isExpanded && "lg:hidden",
                )}
              >
                {group.label}
              </p>
              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const active = location.pathname === item.to;
                  const Icon = item.icon;
                  const showUnreadBadge = item.to === "/notifications" && unreadCount > 0;
                  return (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        onClick={closeMobileMenu}
                        aria-label={
                          showUnreadBadge
                            ? `${item.label}, ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
                            : item.label
                        }
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group relative flex h-10 items-center rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70",
                          isExpanded
                            ? "gap-2.5 px-3"
                            : "gap-2.5 px-3 lg:justify-center lg:px-0",
                          active
                            ? "sf-nav-active bg-accent/15 text-foreground"
                            : "text-muted hover:bg-surface-2 hover:text-foreground",
                        )}
                      >
                        <Icon
                          className={cn(
                            "h-[18px] w-[18px] shrink-0 transition-colors duration-150",
                            active
                              ? "text-accent-bright"
                              : "text-muted-dim group-hover:text-foreground-secondary",
                          )}
                          aria-hidden="true"
                        />
                        <span
                          className={cn(
                            "truncate",
                            !isExpanded && "lg:hidden",
                          )}
                        >
                          {item.label}
                        </span>

                        {showUnreadBadge && (
                          <span
                            className={cn(
                              "ml-auto inline-flex h-4 min-w-4 shrink-0 items-center justify-center rounded-full bg-accent px-1 text-2xs font-semibold leading-none text-white tabular-nums",
                              !isExpanded && "lg:hidden",
                            )}
                            aria-hidden="true"
                          >
                            {unreadCount > 9 ? "9+" : unreadCount}
                          </span>
                        )}
                        {showUnreadBadge && !isExpanded && (
                          <span
                            className="absolute right-1.5 top-1.5 hidden h-1.5 w-1.5 rounded-full bg-accent-bright lg:block"
                            aria-hidden="true"
                          />
                        )}

                        {/* Hover label for the collapsed rail */}
                        {!isExpanded && (
                          <span
                            role="tooltip"
                            aria-hidden="true"
                            className="pointer-events-none absolute left-full top-1/2 z-[60] ml-3 hidden -translate-y-1/2 items-center whitespace-nowrap rounded-md border border-border-strong bg-surface-3 px-2.5 py-1.5 text-xs font-medium text-foreground opacity-0 shadow-popover transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100 lg:flex"
                          >
                            {item.label}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Footer: expanded / mobile version */}
        <div
          className={cn(
            "shrink-0 border-t border-border p-3",
            !isExpanded && "lg:hidden",
          )}
        >
          {isDemoMode && (
            <p className="mb-2.5 flex items-center gap-1.5 rounded-md border border-gold/25 bg-gold/10 px-2.5 py-1.5 text-2xs font-medium text-gold">
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold"
                aria-hidden="true"
              />
              Demo data mode
            </p>
          )}
          <div className="flex items-center gap-1.5 rounded-lg py-1">
            <button
              type="button"
              onClick={openProfile}
              aria-label="Open profile"
              aria-haspopup="dialog"
              className="group flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-left transition-colors duration-150 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  accentTile,
                  frameClass,
                )}
                aria-hidden="true"
              >
                {initials}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-foreground">
                  {user?.name ?? "Account"}
                </span>
                <span className="block truncate text-xs text-muted-dim">
                  {user?.email ?? ""}
                </span>
                {equippedTitle && (
                  <span className="mt-0.5 block truncate text-2xs font-semibold uppercase tracking-wider text-accent-bright">
                    {equippedTitle}
                  </span>
                )}
              </span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-dim transition-colors duration-150 hover:bg-surface-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
              aria-label="Log out"
              title="Log out"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Footer: collapsed desktop rail */}
        <div
          className={cn(
            "hidden shrink-0 flex-col items-center gap-2 border-t border-border py-3",
            !isExpanded && "lg:flex",
          )}
        >
          {isDemoMode && (
            <span
              title="Demo data mode"
              className="flex h-7 w-7 items-center justify-center rounded-md border border-gold/25 bg-gold/10"
            >
              <span
                className="h-1.5 w-1.5 rounded-full bg-gold"
                aria-hidden="true"
              />
              <span className="sr-only">Demo data mode</span>
            </span>
          )}
          <button
            type="button"
            onClick={openProfile}
            aria-label="Open profile"
            aria-haspopup="dialog"
            title={
              user?.name
                ? `${user.name}${equippedTitle ? ` — ${equippedTitle}` : ""}${user.email ? ` · ${user.email}` : ""}`
                : "Account"
            }
            className="group cursor-pointer rounded-full transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold",
                accentTile,
                frameClass,
              )}
            >
              {initials}
            </span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-dim transition-colors duration-150 hover:bg-surface-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
            aria-label="Log out"
            title="Log out"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="-ml-1 inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 lg:hidden"
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
              aria-controls="app-sidebar"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => setIsExpanded((value) => !value)}
              className="-ml-1 hidden h-9 w-9 items-center justify-center rounded-lg text-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 lg:inline-flex"
              aria-label={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
              aria-expanded={isExpanded}
              aria-controls="app-sidebar"
              title={isExpanded ? "Collapse sidebar" : "Expand sidebar"}
            >
              {isExpanded ? (
                <PanelLeftClose className="h-[18px] w-[18px]" aria-hidden="true" />
              ) : (
                <PanelLeftOpen className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
            </button>

            <span className="truncate font-display text-sm font-semibold text-foreground">
              {pageTitle}
            </span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {/* Compact XP / level readout */}
            <div
              className="hidden items-center gap-2.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 sm:flex"
              aria-label={`Level ${level}, ${xp} XP, ${coins} Forge Coins`}
            >
              <span className="flex items-center gap-1 text-xs font-semibold text-accent-bright">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                Lv {level}
              </span>
              <div
                className="h-1 w-16 overflow-hidden rounded-full bg-surface-3"
                aria-hidden="true"
              >
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-500 ease-out"
                  style={{ width: `${xpProgress.pct}%` }}
                />
              </div>
              <span className="text-2xs tabular-nums text-muted">
                {xp.toLocaleString()} XP
              </span>
              <span
                className="flex items-center gap-1 border-l border-border pl-2.5 text-2xs font-semibold tabular-nums text-gold"
                aria-hidden="true"
              >
                <Coins className="h-3 w-3" />
                {coins.toLocaleString()}
              </span>
            </div>

            <NotificationBell />

            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold sm:hidden",
                accentTile,
                frameClass,
              )}
              aria-hidden="true"
            >
              {initials}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main id="main-content" className="flex-1">
          <div
            key={location.pathname}
            className="sf-page-enter mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8"
          >
            {children}
          </div>
        </main>
      </div>

      <ProfileModal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
      />
    </div>
  );
}
