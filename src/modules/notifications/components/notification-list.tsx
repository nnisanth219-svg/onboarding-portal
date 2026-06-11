'use client';

import type { AppNotification } from '@/data/types';
import { getNotificationTimeLabel } from '@/lib/notifications/build-notifications';
import { cn } from '@/lib/utils';
import { CheckCircle2, ClipboardList, FileText, Settings, UserRound } from 'lucide-react';
import Link from 'next/link';

const categoryIcon = {
  task: ClipboardList,
  document: FileText,
  employee: UserRound,
  system: Settings,
} as const;

type NotificationListProps = {
  notifications: AppNotification[];
  readIds: Set<string>;
  onNotificationClick?: (notification: AppNotification) => void;
  compact?: boolean;
};

export function NotificationList({
  notifications,
  readIds,
  onNotificationClick,
  compact = false,
}: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <div className={cn('text-center', compact ? 'px-4 py-8' : 'px-6 py-12')}>
        <CheckCircle2 className="mx-auto h-8 w-8 text-success" strokeWidth={1.75} />
        <p className="mt-3 text-sm font-medium text-foreground">You&apos;re all caught up</p>
        <p className="mt-1 text-xs text-muted">No new onboarding alerts right now.</p>
      </div>
    );
  }

  return (
    <ul className={cn('divide-y divide-border/70', compact && 'max-h-[min(24rem,60vh)] overflow-y-auto')}>
      {notifications.map((notification) => {
        const Icon = categoryIcon[notification.category];
        const isUnread = !readIds.has(notification.id);

        return (
          <li key={notification.id}>
            <Link
              href={notification.href}
              onClick={() => onNotificationClick?.(notification)}
              className={cn(
                'flex gap-3 transition-colors hover:bg-hover',
                compact ? 'px-4 py-3.5' : 'px-6 py-4',
                isUnread && 'bg-primary-soft/30',
              )}
            >
              <div
                className={cn(
                  'mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border',
                  notification.priority === 'high'
                    ? 'border-warning/30 bg-warning/10 text-warning'
                    : 'border-border bg-canvas-muted text-muted',
                )}
              >
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{notification.title}</p>
                  {isUnread ? (
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{notification.message}</p>
                <p className="mt-1.5 text-[11px] text-muted">{getNotificationTimeLabel(notification)}</p>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
