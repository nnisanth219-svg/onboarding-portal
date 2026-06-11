'use client';

import { PageHero } from '@/components/app/page-hero';
import { AppLoader, Button, Card } from '@/components/ui';
import type { AppNotification } from '@/data/types';
import {
  countUnreadNotifications,
  getReadNotificationIds,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/lib/notifications/read-state';
import { fetchNotifications } from '@/modules/notifications/api/client';
import { NotificationList } from '@/modules/notifications/components/notification-list';
import { Settings } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [readIds, setReadIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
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
    void loadNotifications();
  }, [loadNotifications]);

  const unreadCount = countUnreadNotifications(notifications);

  return (
    <div className="space-y-6">
      <PageHero
        eyebrow="Workspace"
        title="Notifications"
        subtitle="Onboarding alerts for tasks, documents, and new hires across your workspace"
        breadcrumbs={[{ label: 'Notifications' }]}
        actions={
          <div className="flex flex-wrap gap-2">
            {unreadCount > 0 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  markAllNotificationsRead(notifications.map((item) => item.id));
                  setReadIds(getReadNotificationIds());
                }}
              >
                Mark all read
              </Button>
            ) : null}
            <Link
              href="/settings#notifications"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-hover"
            >
              <Settings className="h-4 w-4" />
              Notification settings
            </Link>
          </div>
        }
      />

      <Card padding="none" className="overflow-hidden">
        {loading ? (
          <AppLoader variant="section" className="py-12" />
        ) : error ? (
          <div className="px-6 py-12 text-center">
            <p className="text-sm text-danger">{error}</p>
            <Button className="mt-4" variant="secondary" type="button" onClick={() => void loadNotifications()}>
              Try again
            </Button>
          </div>
        ) : (
          <NotificationList
            notifications={notifications}
            readIds={readIds}
            onNotificationClick={(notification) => {
              markNotificationRead(notification.id);
              setReadIds(getReadNotificationIds());
            }}
          />
        )}
      </Card>
    </div>
  );
}
