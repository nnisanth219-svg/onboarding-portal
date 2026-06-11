'use client';

import { SidebarBrand } from '@/components/app/sidebar-brand';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/lib/rbac/permissions-context';
import { NAV_ITEMS } from '@/lib/rbac/routes';
import {
  BarChart3,
  CheckSquare,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Settings,
  Shield,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const ICONS = {
  '/': LayoutDashboard,
  '/employees': Users,
  '/tasks': CheckSquare,
  '/reports': BarChart3,
  '/user-management': Shield,
  '/settings': Settings,
} as const;

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar() {
  const pathname = usePathname();
  const { can, loading } = usePermissions();
  const [userMgmtOpen, setUserMgmtOpen] = useState(
    pathname.startsWith('/user-management'),
  );

  const visibleItems = loading
    ? []
    : NAV_ITEMS.filter((item) => can(item.permission));

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[260px] flex-col border-r border-border/80 bg-surface lg:flex">
      <div className="relative border-b border-border/80 px-5 py-5">
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-primary/[0.07] via-transparent to-blue-500/[0.04]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-primary/25 to-transparent"
          aria-hidden
        />
        <SidebarBrand />
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const Icon = ICONS[item.href as keyof typeof ICONS] ?? LayoutDashboard;
          const hasChildren = item.children?.some((child) => can(child.permission));

          if (item.children && hasChildren) {
            const childActive = item.children.some((child) => isActive(pathname, child.href));
            const parentActive = isActive(pathname, item.href) || childActive;

            return (
              <div key={item.href}>
                <button
                  type="button"
                  onClick={() => setUserMgmtOpen((open) => !open)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                    parentActive
                      ? 'bg-primary-soft text-primary shadow-xs'
                      : 'text-muted hover:bg-hover hover:text-foreground',
                  )}
                >
                  <Icon
                    className={cn('h-5 w-5 shrink-0', parentActive ? 'text-primary' : 'text-muted')}
                    strokeWidth={1.75}
                  />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={cn(
                      'h-4 w-4 shrink-0 transition-transform',
                      userMgmtOpen ? 'rotate-180' : '',
                    )}
                    strokeWidth={1.75}
                  />
                </button>
                {userMgmtOpen ? (
                  <div className="ml-4 mt-0.5 space-y-0.5 border-l border-border/70 pl-3">
                    {item.children
                      .filter((child) => can(child.permission))
                      .map((child) => {
                        const active = isActive(pathname, child.href);
                        return (
                          <Link
                            key={child.href}
                            href={child.href}
                            className={cn(
                              'block rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                              active
                                ? 'bg-primary-soft text-primary'
                                : 'text-muted hover:bg-hover hover:text-foreground',
                            )}
                          >
                            {child.label}
                          </Link>
                        );
                      })}
                  </div>
                ) : null}
              </div>
            );
          }

          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
                active
                  ? 'bg-primary-soft text-primary shadow-xs'
                  : 'text-muted hover:bg-hover hover:text-foreground',
              )}
            >
              <Icon
                className={cn('h-5 w-5 shrink-0', active ? 'text-primary' : 'text-muted')}
                strokeWidth={1.75}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/80 p-3">
        <Link
          href="/logout"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors duration-200 hover:bg-hover hover:text-foreground"
        >
          <LogOut className="h-5 w-5" strokeWidth={1.75} />
          Sign out
        </Link>
      </div>
    </aside>
  );
}
