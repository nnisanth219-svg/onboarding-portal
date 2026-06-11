'use client';

import { SidebarBrand } from '@/components/app/sidebar-brand';
import { cn } from '@/lib/utils';
import { usePermissions } from '@/lib/rbac/permissions-context';
import { NAV_ITEMS } from '@/lib/rbac/routes';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { can, loading } = usePermissions();

  const flatLinks = loading
    ? []
    : NAV_ITEMS.flatMap((item) => {
        if (!can(item.permission)) return [];
        if (item.children) {
          return item.children
            .filter((child) => can(child.permission))
            .map((child) => ({ label: child.label, href: child.href }));
        }
        return [{ label: item.label, href: item.href }];
      });

  return (
    <div className="border-b border-border/80 bg-surface/95 px-4 py-3 backdrop-blur-md lg:hidden">
      <div className="flex items-center justify-between gap-3">
        <SidebarBrand compact className="min-w-0" />
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="shrink-0 rounded-xl border border-border/80 bg-surface p-2 text-foreground"
          aria-label="Menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open ? (
        <nav className="mt-3 flex flex-col gap-1 border-t border-border/60 pt-3">
          {flatLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className={cn(
                'rounded-xl px-3 py-2 text-sm font-medium',
                pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
                  ? 'bg-primary-soft text-primary'
                  : 'text-muted hover:bg-hover',
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
