import type { SessionUser } from '@/lib/auth/session';
import { bootstrapWorkspaceRbac, resolveUserAccess } from '@/lib/rbac/resolve-access';
import { resolveWorkspaceOwnerId } from '@/lib/rbac/workspace';

export async function enrichSessionUser(user: SessionUser): Promise<SessionUser> {
  const workspaceOwnerId = await resolveWorkspaceOwnerId();

  if (!workspaceOwnerId) {
    return {
      ...user,
      workspaceOwnerId: null,
      permissions: [],
      roleId: null,
      roleName: 'Workspace unavailable',
      isSuperAdmin: false,
      isUnassigned: true,
    };
  }

  const access = await resolveUserAccess(workspaceOwnerId, {
    id: user.id,
    email: user.email,
    name: user.name,
  });

  return {
    ...user,
    workspaceOwnerId,
    permissions: access.permissions,
    roleId: access.roleId,
    roleName: access.roleName,
    isSuperAdmin: access.isSuperAdmin,
    isUnassigned: access.isUnassigned,
  };
}

export async function ensureUserRbac(user: SessionUser): Promise<void> {
  await bootstrapWorkspaceRbac({
    id: user.id,
    email: user.email,
    name: user.name,
  });
}
