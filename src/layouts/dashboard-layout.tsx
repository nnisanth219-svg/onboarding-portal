'use client';

import { MobileNav } from '@/components/app/mobile-nav';
import { Sidebar } from '@/components/app/sidebar';
import { TopBar } from '@/components/app/top-bar';
import { PermissionGuard } from '@/components/rbac/permission-guard';
import { PermissionsProvider } from '@/lib/rbac/permissions-context';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <PermissionsProvider>
      <div className="min-h-screen bg-canvas">
        <Sidebar />
        <div className="lg:pl-[260px]">
          <MobileNav />
          <TopBar />
          <main className="px-4 py-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1400px]">
              <PermissionGuard>{children}</PermissionGuard>
            </div>
          </main>
        </div>
      </div>
    </PermissionsProvider>
  );
}
