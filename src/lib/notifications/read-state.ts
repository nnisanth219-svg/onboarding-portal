const STORAGE_KEY = 'onboardhub-read-notification-ids';

function readIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return new Set();
    return new Set(parsed.filter((id): id is string => typeof id === 'string'));
  } catch {
    return new Set();
  }
}

function writeIds(ids: Set<string>) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]));
}

export function getReadNotificationIds() {
  return readIds();
}

export function markNotificationRead(id: string) {
  const ids = readIds();
  ids.add(id);
  writeIds(ids);
}

export function markAllNotificationsRead(notificationIds: string[]) {
  const ids = readIds();
  for (const id of notificationIds) ids.add(id);
  writeIds(ids);
}

export function filterUnreadNotifications<T extends { id: string }>(notifications: T[]) {
  const readIds = getReadNotificationIds();
  return notifications.filter((notification) => !readIds.has(notification.id));
}

export function countUnreadNotifications<T extends { id: string }>(notifications: T[]) {
  return filterUnreadNotifications(notifications).length;
}
