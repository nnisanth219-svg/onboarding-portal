import type { UserAccess } from '@/data/types';
import { getRole } from '@/lib/firestore/roles';
import {
  assignUserRole,
  ensureOwnerSuperAdminAssignment,
  findAssignmentForUser,
} from '@/lib/firestore/user-role-assignments';
import {
  hasPermission,
  PERMISSION_ALL,
  PERMISSIONS,
  SUPER_ADMIN_ROLE_NAME,
  SUPER_ADMIN_ROLE_SLUG,
} from '@/lib/rbac/permissions';
import { ensureSuperAdminRoleRecord, seedPredefinedRoles } from '@/lib/rbac/seed-roles';
import { isSuperAdminEmail } from '@/lib/rbac/workspace';

export type AccessUser = {
  id: string;
  email: string;
  name: string;
};

const UNASSIGNED_ACCESS: UserAccess = {
  permissions: [PERMISSIONS.DASHBOARD_VIEW],
  roleId: null,
  roleName: 'Unassigned',
  isSuperAdmin: false,
  isUnassigned: true,
};

export async function bootstrapWorkspaceRbac(user: AccessUser): Promise<void> {
  if (!isSuperAdminEmail(user.email)) return;

  const { resolveWorkspaceOwnerId } = await import('@/lib/rbac/workspace');
  const workspaceOwnerId = await resolveWorkspaceOwnerId();
  if (!workspaceOwnerId || user.id !== workspaceOwnerId) return;

  await seedPredefinedRoles(workspaceOwnerId);
  const superAdminRoleId = await ensureSuperAdminRoleRecord(workspaceOwnerId);
  if (!superAdminRoleId) return;

  await ensureOwnerSuperAdminAssignment(workspaceOwnerId, user, superAdminRoleId);
}

export async function resolveUserAccess(
  workspaceOwnerId: string,
  user: AccessUser,
): Promise<UserAccess> {
  await seedPredefinedRoles(workspaceOwnerId);

  if (isSuperAdminEmail(user.email)) {
    const superAdminRoleId = await ensureSuperAdminRoleRecord(workspaceOwnerId);
    if (superAdminRoleId) {
      await ensureOwnerSuperAdminAssignment(workspaceOwnerId, user, superAdminRoleId);
      return {
        permissions: [PERMISSION_ALL],
        roleId: superAdminRoleId,
        roleName: SUPER_ADMIN_ROLE_NAME,
        isSuperAdmin: true,
        isUnassigned: false,
      };
    }
  }

  const assignment = await findAssignmentForUser(workspaceOwnerId, user.id, user.email);
  if (!assignment) return UNASSIGNED_ACCESS;

  const role = await getRole(workspaceOwnerId, assignment.roleId);
  if (!role) return UNASSIGNED_ACCESS;

  const isSuperAdmin =
    role.slug === SUPER_ADMIN_ROLE_SLUG || role.permissions.includes(PERMISSION_ALL);

  if (isSuperAdmin && !isSuperAdminEmail(user.email)) {
    return UNASSIGNED_ACCESS;
  }

  return {
    permissions: role.permissions,
    roleId: role.id,
    roleName: role.name,
    isSuperAdmin,
    isUnassigned: false,
  };
}

export function assertPermission(access: UserAccess, permission: string | string[]): void {
  if (!hasPermission(access.permissions, permission as never)) {
    throw new Error('You do not have permission to perform this action.');
  }
}

export function hasOperationalAccess(permissions: string[]): boolean {
  return hasPermission(permissions, [
    PERMISSIONS.EMPLOYEES_VIEW,
    PERMISSIONS.TASKS_VIEW,
    PERMISSIONS.DOCUMENTS_VIEW,
    PERMISSIONS.REPORTS_VIEW,
    PERMISSION_ALL,
  ]);
}
