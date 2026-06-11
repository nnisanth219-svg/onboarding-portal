'use client';

import { AppLoader, Card } from '@/components/ui';
import { buttonClasses } from '@/components/ui/button';
import { usePermissions } from '@/lib/rbac/permissions-context';
import { permissionForPath } from '@/lib/rbac/routes';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function PermissionGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { can, loading, roleName } = usePermissions();

  const required = permissionForPath(pathname);

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <AppLoader />
      </div>
    );
  }

  if (required && !can(required)) {
    return (
      <Card padding="lg" className="max-w-lg">
        <h2 className="font-display text-lg font-semibold text-foreground">Access restricted</h2>
        <p className="mt-2 text-sm text-muted">
          Your role{roleName ? ` (${roleName})` : ''} does not include permission to view this page.
          Contact your Super Admin if you need access.
        </p>
        <Link href="/" className={`${buttonClasses('primary', 'md')} mt-6 inline-flex`}>
          Back to dashboard
        </Link>
      </Card>
    );
  }

  return <>{children}</>;
}
