import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell } from 'lucide-react';
import { useNotifications } from '../../features/notifications/store';
import { NotificationItem } from './NotificationItem';
import { useOnClickOutside } from '../../hooks/useOnClickOutside';
import { cn } from '../../lib/cn';

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { notifications, fetchNotifications, loading } = useNotifications();

  const dropdownRef = useRef<HTMLDivElement>(null);

  useOnClickOutside(dropdownRef as React.RefObject<HTMLElement>, () => setIsOpen(false));

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const recentNotifications = [...notifications]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    )
    .slice(0, 5);

  const handleMarkAsRead = async (notificationId: string) => {
    await useNotifications.getState().markAsRead(notificationId);
  };

  const handleDelete = async (notificationId: string) => {
    await useNotifications.getState().deleteNotification(notificationId);
  };

  const handleViewAll = () => {
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        className={cn(
          'relative inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-150',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70',
          isOpen
            ? 'bg-surface-2 text-foreground'
            : 'text-muted hover:bg-surface-2 hover:text-foreground',
        )}
        aria-label={
          unreadCount > 0
            ? `Notifications, ${unreadCount} unread`
            : 'Notifications'
        }
        aria-expanded={isOpen}
        aria-haspopup="true"
        aria-controls="notification-popover"
        title="Notifications"
      >
        <Bell className="h-[18px] w-[18px]" aria-hidden="true" />
        {unreadCount > 0 && (
          <span
            className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-2xs font-semibold leading-none text-white ring-2 ring-background"
            aria-hidden="true"
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          id="notification-popover"
          aria-label="Notifications"
          className="absolute right-0 top-full z-50 mt-2 w-[min(20rem,calc(100vw-5.75rem))] origin-top-right overflow-hidden rounded-xl border border-border bg-surface shadow-popover animate-scale-in sm:w-[22rem]"
        >
          <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-3">
            <div>
              <h3 className="font-display text-sm font-semibold text-foreground">
                Notifications
              </h3>
              <p className="mt-0.5 text-xs text-muted">
                {unreadCount > 0
                  ? `${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}`
                  : 'You are all caught up'}
              </p>
            </div>
            {unreadCount > 0 && (
              <span className="mt-0.5 inline-flex items-center rounded-md border border-accent/40 bg-accent/15 px-1.5 py-0.5 text-2xs font-semibold text-accent-bright">
                {unreadCount} new
              </span>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto overscroll-contain py-1">
            {loading && notifications.length === 0 ? (
              <div className="space-y-2 px-4 py-3" aria-busy="true" aria-label="Loading notifications">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-start gap-3">
                    <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-surface-2" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-full animate-pulse rounded bg-surface-2" />
                      <div className="h-3 w-1/3 animate-pulse rounded bg-surface-2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentNotifications.length > 0 ? (
              <ul className="divide-y divide-border/60">
                {recentNotifications.map((notification) => (
                  <li key={notification._id}>
                    <NotificationItem
                      notification={{
                        ...notification,
                        type: notification.type as
                          | 'achievement'
                          | 'gamification'
                          | 'goal'
                          | 'reminder'
                          | 'milestone'
                          | 'tip',
                      }}
                      onClick={handleMarkAsRead}
                      onDelete={handleDelete}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center px-4 py-10 text-center">
                <span className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface-2 text-muted">
                  <Bell className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="text-sm font-medium text-foreground-secondary">
                  No notifications yet
                </p>
                <p className="mt-1 text-xs text-muted">
                  Achievements and reminders will show up here.
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-border bg-surface-2/40 px-4 py-2.5 text-center">
            <Link
              to="/notifications"
              onClick={handleViewAll}
              className="text-xs font-medium text-accent-bright transition-colors duration-150 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 rounded"
            >
              View all notifications
              {notifications.length > 0 ? ` (${notifications.length})` : ''}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
