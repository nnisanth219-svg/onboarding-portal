'use client';

import { NotificationsPanel } from '@/components/app/notifications-panel';
import { cn } from '@/lib/utils';
import { useSessionUser } from '@/lib/auth/hooks';
import { countUnreadNotifications } from '@/lib/notifications/read-state';
import { fetchNotifications } from '@/modules/notifications/api/client';
import { Bell, ChevronDown, Search } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';

function initials(name: string) {
  return name
    .split(' ')
    .map((p) => p[0]?.toUpperCase())
    .filter(Boolean)
    .slice(0, 2)
    .join('');
}

export function TopBar() {
  const { user, hydrated } = useSessionUser();
  const displayName = hydrated && user?.name ? user.name : 'Guest';
  const displayEmail = hydrated && user?.email ? user.email : '';
  const userInitials = useMemo(() => (hydrated && user?.name ? initials(user.name) : 'HR'), [hydrated, user?.name]);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const { notifications } = await fetchNotifications();
      setUnreadCount(countUnreadNotifications(notifications));
    } catch {
      setUnreadCount(0);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void refreshUnreadCount();
  }, [hydrated, refreshUnreadCount]);

  useEffect(() => {
    if (!notificationsOpen) {
      void refreshUnreadCount();
    }
  }, [notificationsOpen, refreshUnreadCount]);

  const handleToggleNotifications = () => {
    setNotificationsOpen((open) => !open);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-border/80 bg-surface/90 shadow-xs backdrop-blur-md">
      <div className="flex h-14 items-center justify-between gap-4 px-6 lg:px-8">
        <div className="hidden min-w-0 flex-1 md:block">
          <p className="font-display text-sm font-semibold tracking-tight text-foreground">OnboardHub</p>
          <p className="text-xs text-muted">Employee onboarding workspace</p>
        </div>

        <div className="flex flex-1 items-center justify-end gap-3 md:flex-none">
          <div className="hidden items-center gap-2 rounded-xl border border-border/80 bg-surface px-3 py-2 shadow-xs transition-colors duration-200 focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/10 md:flex md:min-w-[220px] lg:min-w-[280px]">
            <Search className="h-4 w-4 shrink-0 text-muted" strokeWidth={1.75} />
            <input
              placeholder="Search employees, tasks…"
              className="w-full border-0 bg-transparent text-sm font-normal text-foreground placeholder:text-muted focus:outline-none"
            />
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={handleToggleNotifications}
              aria-expanded={notificationsOpen}
              aria-haspopup="dialog"
              className={cn(
                'relative flex h-10 w-10 items-center justify-center rounded-xl border border-border/80 bg-surface text-muted transition-colors duration-200 hover:bg-hover hover:text-foreground',
                notificationsOpen && 'border-primary/30 bg-primary-soft text-primary',
              )}
              aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
            >
              <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
              {unreadCount > 0 ? (
                <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              ) : null}
            </button>

            <NotificationsPanel open={notificationsOpen} onClose={() => setNotificationsOpen(false)} />
          </div>

          <Link
            href="/settings"
            className={cn(
              'flex items-center gap-2.5 rounded-xl border border-border/80 bg-surface py-1.5 pl-1.5 pr-3 shadow-xs transition-colors duration-200 hover:bg-hover',
            )}
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-xs font-semibold text-primary">
              {userInitials}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium leading-tight text-foreground">{displayName}</p>
              {displayEmail ? (
                <p className="text-xs font-normal text-muted">
                  {displayEmail}
                  {user?.roleName ? ` · ${user.roleName}` : ''}
                </p>
              ) : null}
            </div>
            <ChevronDown className="hidden h-4 w-4 text-muted sm:block" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </header>
  );
}

export type BreadcrumbItem = { label: string; href?: string };
