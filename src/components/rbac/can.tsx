'use client';

import { usePermissions } from '@/lib/rbac/permissions-context';
import type { Permission } from '@/lib/rbac/permissions';

type CanProps = {
  permission: Permission | Permission[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
};

export function Can({ permission, children, fallback = null }: CanProps) {
  const { can, loading } = usePermissions();
  if (loading) return null;
  return can(permission) ? <>{children}</> : <>{fallback}</>;
}
