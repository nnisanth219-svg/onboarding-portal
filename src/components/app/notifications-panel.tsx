'use client';

import { AppLoader, Button } from '@/components/ui';
import type { AppNotification } from '@/data/types';
import {
  countUnreadNotifications,
  getReadNotificationIds,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/lib/notifications/read-state';
import { cn } from '@/lib/utils';
import { fetchNotifications } from '@/modules/notifications/api/client';
import { NotificationList } from '@/modules/notifications/components/notification-list';
import { Bell, Settings } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';

type NotificationsPanelProps = {
  open: boolean;
  onClose: () => void;
};

export function NotificationsPanel({ open, onClose }: NotificationsPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { notifications: data } = await fetchNotifications();
      setNotifications(data);
      setReadIds(getReadNotificationIds());
    } catch (err) {
      setNotifications([]);
      setError(err instanceof Error ? err.message : 'Failed to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void loadNotifications();
  }, [open, loadNotifications]);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  const handleNotificationClick = (notification: AppNotification) => {
    markNotificationRead(notification.id);
    setReadIds(getReadNotificationIds());
    onClose();
  };

  const handleMarkAllRead = () => {
    markAllNotificationsRead(notifications.map((item) => item.id));
    setReadIds(getReadNotificationIds());
  };

  const unreadCount = countUnreadNotifications(notifications);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-label="Notifications"
      className={cn(
        'absolute right-0 top-[calc(100%+0.5rem)] z-50 w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border/90 bg-surface shadow-modal',
      )}
    >
      <div className="flex items-center justify-between border-b border-border/80 px-4 py-3.5">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" strokeWidth={1.75} />
          <div>
            <p className="text-sm font-semibold text-foreground">Notifications</p>
            <p className="text-xs text-muted">
              {unreadCount > 0 ? `${unreadCount} unread alert${unreadCount === 1 ? '' : 's'}` : 'All caught up'}
            </p>
          </div>
        </div>
        {unreadCount > 0 ? (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="text-xs font-medium text-primary hover:underline"
          >
            Mark all read
          </button>
        ) : null}
      </div>

      {loading ? (
        <AppLoader variant="section" className="py-10" />
      ) : error ? (
        <div className="px-4 py-8 text-center">
          <p className="text-sm text-danger">{error}</p>
          <Button className="mt-3" variant="secondary" size="sm" type="button" onClick={() => void loadNotifications()}>
            Try again
          </Button>
        </div>
      ) : (
        <NotificationList
          notifications={notifications}
          readIds={readIds}
          onNotificationClick={handleNotificationClick}
          compact
        />
      )}

      <div className="flex items-center justify-between gap-3 border-t border-border/80 bg-canvas-muted/30 px-4 py-3">
        <Link
          href="/notifications"
          onClick={onClose}
          className="text-xs font-medium text-foreground hover:text-primary hover:underline"
        >
          View all notifications
        </Link>
        <Link
          href="/settings#notifications"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-primary hover:underline"
        >
          <Settings className="h-3.5 w-3.5" />
          Notification settings
        </Link>
      </div>
    </div>
  );
}
