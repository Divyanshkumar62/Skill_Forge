import { format } from 'date-fns';
import { X, BellRing, Trophy, Target, Flag, MessageSquare } from 'lucide-react';
import type { Notification } from '../../types/notifications';
import { cn } from '../../lib/cn';

interface NotificationItemProps {
  notification: Notification;
  onClick: (id: string) => void;
  onDelete: (id: string) => void;
}

const ICON_WRAPPER: Record<string, string> = {
  achievement: 'bg-warning/10 text-warning',
  gamification: 'bg-warning/10 text-warning',
  goal: 'bg-accent/10 text-accent-bright',
  reminder: 'bg-accent/10 text-accent-bright',
  milestone: 'bg-info/10 text-info',
  tip: 'bg-surface-3 text-muted',
  general: 'bg-surface-3 text-muted',
};

const getIcon = (type: string) => {
  switch (type) {
    case 'achievement':
    case 'gamification':
      return <Trophy className="h-4 w-4" aria-hidden="true" />;
    case 'goal':
    case 'reminder':
      return <Target className="h-4 w-4" aria-hidden="true" />;
    case 'milestone':
      return <Flag className="h-4 w-4" aria-hidden="true" />;
    case 'tip':
    case 'general':
      return <MessageSquare className="h-4 w-4" aria-hidden="true" />;
    default:
      return <BellRing className="h-4 w-4" aria-hidden="true" />;
  }
};

export const NotificationItem = ({ notification, onClick, onDelete }: NotificationItemProps) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete(notification._id);
  };

  const isRecent = new Date(notification.createdAt) > new Date(Date.now() - 24 * 60 * 60 * 1000);

  return (
    <div className="group relative flex items-start gap-2 px-4 py-3 transition-colors duration-150 hover:bg-surface-2/60">
      <button
        type="button"
        onClick={() => onClick(notification._id)}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70"
        aria-label={`${notification.read ? '' : 'Mark as read: '}${notification.message}`}
      >
        <span
          className={cn(
            'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
            ICON_WRAPPER[notification.type] ?? ICON_WRAPPER.general,
          )}
        >
          {getIcon(notification.type)}
        </span>

        <span className="min-w-0 flex-1">
          <span
            className={cn(
              'block text-sm leading-snug',
              notification.read ? 'text-muted' : 'text-foreground',
            )}
          >
            {notification.message}
          </span>
          <span className="mt-1.5 flex items-center gap-2 text-2xs text-muted-dim">
            <span className="font-semibold uppercase tracking-wider">
              {notification.type}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {isRecent
                ? format(new Date(notification.createdAt), 'HH:mm')
                : format(new Date(notification.createdAt), 'MMM dd')}
            </span>
          </span>
        </span>
      </button>

      <div className="flex shrink-0 items-center gap-1">
        {!notification.read && (
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent-bright"
            aria-label="Unread"
          />
        )}
        <button
          type="button"
          onClick={handleDelete}
          className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-dim opacity-0 transition-[opacity,background-color,color] duration-150 hover:bg-surface-3 hover:text-danger focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-bright/70 group-hover:opacity-100"
          aria-label={`Delete notification: ${notification.message}`}
          title="Delete notification"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};
