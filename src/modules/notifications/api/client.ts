import type { AppNotification } from '@/data/types';
import { apiJson } from '@/lib/http/client';

export type NotificationsResponse = {
  notifications: AppNotification[];
  unreadCount: number;
  limited?: boolean;
  roleName?: string | null;
};

export async function fetchNotifications() {
  return apiJson<NotificationsResponse>('/api/notifications');
}
