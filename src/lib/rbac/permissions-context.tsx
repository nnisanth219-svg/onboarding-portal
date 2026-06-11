'use client';

import { useSessionUser } from '@/lib/auth/hooks';
import { hasPermission, type Permission } from '@/lib/rbac/permissions';
import { createContext, useCallback, useContext, useMemo } from 'react';

type PermissionsContextValue = {
  permissions: string[];
  roleId: string | null;
  roleName: string | null;
  isSuperAdmin: boolean;
  isUnassigned: boolean;
  loading: boolean;
  can: (permission: Permission | Permission[]) => boolean;
  canAll: (permission: Permission[]) => boolean;
};

const PermissionsContext = createContext<PermissionsContextValue | null>(null);

export function PermissionsProvider({ children }: { children: React.ReactNode }) {
  const { user, loading } = useSessionUser();

  const permissions = user?.permissions ?? [];
  const roleId = user?.roleId ?? null;
  const roleName = user?.roleName ?? null;
  const isSuperAdmin = Boolean(user?.isSuperAdmin);
  const isUnassigned = Boolean(user?.isUnassigned);

  const can = useCallback(
    (permission: Permission | Permission[]) => hasPermission(permissions, permission),
    [permissions],
  );

  const canAll = useCallback(
    (required: Permission[]) => required.every((perm) => can(perm)),
    [can],
  );

  const value = useMemo(
    () => ({
      permissions,
      roleId,
      roleName,
      isSuperAdmin,
      isUnassigned,
      loading,
      can,
      canAll,
    }),
    [permissions, roleId, roleName, isSuperAdmin, isUnassigned, loading, can, canAll],
  );

  return <PermissionsContext.Provider value={value}>{children}</PermissionsContext.Provider>;
}

export function usePermissions() {
  const context = useContext(PermissionsContext);
  if (!context) {
    throw new Error('usePermissions must be used within PermissionsProvider');
  }
  return context;
}
