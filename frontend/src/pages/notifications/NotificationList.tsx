import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CheckCheck,
  Trash2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import {
  Button,
  Dropdown,
  EmptyState,
  Modal,
  PageHeader,
  Skeleton,
} from '../../components/ui';
import { useNotifications } from '../../features/notifications/store';
import { NotificationItem } from '../../components/notifications/NotificationItem';
import { toast } from '../../lib/toast';
import { cn } from '../../lib/cn';

type ReadFilter = 'all' | 'unread' | 'read';

const CORE_TYPES = ['achievement', 'reminder', 'goal', 'milestone'] as const;
const TYPE_LABELS: Record<string, string> = {
  achievement: 'Achievement',
  reminder: 'Reminder',
  goal: 'Goal',
  milestone: 'Milestone',
  tip: 'Tip',
  gamification: 'Gamification',
  general: 'General',
};

const formatTypeLabel = (type: string) =>
  TYPE_LABELS[type] ?? type.charAt(0).toUpperCase() + type.slice(1);

const READ_FILTERS: Array<{ value: ReadFilter; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'unread', label: 'Unread' },
  { value: 'read', label: 'Read' },
];

const NotificationList = () => {
  const {
    notifications,
    loading,
    error,
    fetchNotifications,
  } = useNotifications();

  const [filter, setFilter] = useState<ReadFilter>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [deleteAllOpen, setDeleteAllOpen] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = useMemo(
    () => notifications.filter((notification) => !notification.read).length,
    [notifications],
  );

  const uniqueTypes = useMemo(
    () => [...new Set(notifications.map((notification) => notification.type))],
    [notifications],
  );

  const typeOptions = useMemo(() => {
    const extras = uniqueTypes
      .filter((type) => !(CORE_TYPES as readonly string[]).includes(type))
      .sort();
    return [
      { value: 'all', label: 'All types' },
      ...[...CORE_TYPES, ...extras].map((type) => ({
        value: type,
        label: formatTypeLabel(type),
      })),
    ];
  }, [uniqueTypes]);

  // The feed only ever holds the 10 latest notifications, newest first.
  const latestNotifications = useMemo(
    () =>
      [...notifications]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 10),
    [notifications],
  );

  const filteredNotifications = useMemo(
    () =>
      latestNotifications
        .filter((notification) => {
          if (filter === 'unread') return !notification.read;
          if (filter === 'read') return notification.read;
          return true;
        })
        .filter(
          (notification) =>
            typeFilter === 'all' || notification.type === typeFilter,
        ),
    [latestNotifications, filter, typeFilter],
  );

  const handleMarkAsRead = async (notificationId: string) => {
    const target = notifications.find((n) => n._id === notificationId);
    if (target?.read) return;
    const result = await useNotifications.getState().markAsRead(notificationId);
    if (result.ok) {
      toast.success('Marked as read');
    } else {
      toast.error("Couldn't update notification", result.error);
    }
  };

  const handleDelete = async (notificationId: string) => {
    const result =
      await useNotifications.getState().deleteNotification(notificationId);
    if (result.ok) {
      toast.success('Notification deleted');
    } else {
      toast.error("Couldn't delete notification", result.error);
    }
  };

  const handleMarkAllAsRead = async () => {
    const unreadNotifications = notifications.filter(
      (notification) => !notification.read,
    );
    if (unreadNotifications.length === 0) return;
    let failed = 0;
    for (const notification of unreadNotifications) {
      const result = await useNotifications
        .getState()
        .markAsRead(notification._id);
      if (!result.ok) failed += 1;
    }
    if (failed === 0) {
      toast.success(
        'All caught up',
        `${unreadNotifications.length} notification${unreadNotifications.length === 1 ? '' : 's'} marked as read.`,
      );
    } else {
      toast.error("Couldn't mark every notification as read");
    }
  };

  const confirmDeleteAll = async () => {
    let failed = 0;
    for (const notification of notifications) {
      const result = await useNotifications
        .getState()
        .deleteNotification(notification._id);
      if (!result.ok) failed += 1;
    }
    setDeleteAllOpen(false);
    if (failed === 0) {
      toast.success('Notifications cleared');
    } else {
      toast.error("Couldn't delete every notification");
    }
  };

  const showSkeletons = loading && notifications.length === 0;

  return (
    <DashboardLayout>
      <PageHeader
        title="Notifications"
        description={
          unreadCount > 0
            ? `You have ${unreadCount} unread notification${unreadCount === 1 ? '' : 's'}. Showing the 10 most recent.`
            : 'You are all caught up. Showing the 10 most recent notifications.'
        }
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || loading}
            >
              <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Mark all read
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setDeleteAllOpen(true)}
              disabled={notifications.length === 0 || loading}
              className="text-muted hover:bg-danger/10 hover:text-danger"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete all
            </Button>
          </>
        }
      />

      <div className="space-y-6">
        {/* Filter toolbar */}
        <div className="sf-sweep flex flex-col gap-3 rounded-xl border border-border bg-surface p-3 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="group"
            aria-label="Filter by read status"
            className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-surface-2 p-1"
          >
            {READ_FILTERS.map((option) => {
              const active = filter === option.value;
              const count =
                option.value === 'all'
                  ? notifications.length
                  : option.value === 'unread'
                    ? unreadCount
                    : notifications.length - unreadCount;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    'inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70',
                    active
                      ? 'bg-accent/15 text-accent-bright'
                      : 'text-muted hover:bg-surface-3 hover:text-foreground',
                  )}
                >
                  {option.label}
                  <span
                    className={cn(
                      'text-2xs tabular-nums',
                      active ? 'text-accent-bright/80' : 'text-muted-dim',
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {uniqueTypes.length > 0 && (
            <div className="sm:w-48">
              <Dropdown
                aria-label="Filter by notification type"
                value={typeFilter}
                onChange={setTypeFilter}
                options={typeOptions}
                size="sm"
              />
            </div>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            <span className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </span>
            <Button variant="secondary" size="sm" onClick={fetchNotifications}>
              Try again
            </Button>
          </div>
        )}

        {showSkeletons ? (
          <div className="sf-sweep divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface shadow-card">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="flex items-start gap-3 px-4 py-4">
                <Skeleton className="h-8 w-8 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3.5 w-1/3" />
                  <Skeleton className="h-3 w-3/4" />
                  <Skeleton className="h-2.5 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredNotifications.length > 0 ? (
          <div className="space-y-4">
            <ul className="sf-sweep divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface shadow-card">
              {filteredNotifications.map((notification) => (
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
            <p className="text-xs text-muted-dim">
              Showing{' '}
              <span className="font-semibold tabular-nums text-foreground-secondary">
                {filteredNotifications.length}
              </span>{' '}
              of the{' '}
              <span className="font-semibold tabular-nums text-foreground-secondary">
                {latestNotifications.length}
              </span>{' '}
              latest notification{latestNotifications.length === 1 ? '' : 's'}
              {filteredNotifications.length !== latestNotifications.length && (
                <>
                  {' '}
                  <span>(filtered)</span>
                </>
              )}
              . Older notifications roll off automatically.
            </p>
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="Activity from your habits, goals, and achievements will show up here."
          />
        ) : (
          <EmptyState
            icon={Bell}
            title="Nothing matches these filters"
            description="Try switching the read status or notification type to see more."
            action={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setFilter('all');
                  setTypeFilter('all');
                }}
              >
                Clear filters
              </Button>
            }
          />
        )}
      </div>

      <Modal
        open={deleteAllOpen}
        onClose={() => setDeleteAllOpen(false)}
        size="sm"
        title="Delete all notifications"
        description={`Delete all ${notifications.length} notification${notifications.length === 1 ? '' : 's'}?`}
        footer={
          <>
            <Button
              variant="secondary"
              onClick={() => setDeleteAllOpen(false)}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDeleteAll} loading={loading}>
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Delete all
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-muted">
          This clears your notification feed. This action can't be undone.
        </p>
      </Modal>
    </DashboardLayout>
  );
};

export default NotificationList;
