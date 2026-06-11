import { cookies } from 'next/headers';

import { SESSION_COOKIE_NAME } from '@/lib/auth/constants';
import type { SessionUser } from '@/lib/auth/session';
import { requireFirebaseAdmin, verifySessionCookie } from '@/lib/auth/server';
import { apiError } from '@/lib/http/api-error';
import { hasPermission, type Permission } from '@/lib/rbac/permissions';
import { resolveUserAccess } from '@/lib/rbac/resolve-access';
import { resolveWorkspaceOwnerId } from '@/lib/rbac/workspace';

export type AuthorizedSession = SessionUser & {
  workspaceOwnerId: string;
  permissions: string[];
  roleId: string | null;
  roleName: string | null;
  isSuperAdmin: boolean;
  isUnassigned: boolean;
};

export async function requireApiSession(): Promise<SessionUser | Response> {
  try {
    requireFirebaseAdmin();
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Firebase is not configured.', 503);
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const user = await verifySessionCookie(sessionCookie);

  if (!user) {
    return apiError('Sign in required.', 401);
  }

  return user;
}

export async function requireAuthorizedSession(
  permission?: Permission | Permission[],
): Promise<AuthorizedSession | Response> {
  const session = await requireApiSession();
  if (isApiGuardResponse(session)) return session;

  const workspaceOwnerId = await resolveWorkspaceOwnerId();
  if (!workspaceOwnerId) {
    return apiError('Company workspace is not configured. Sign in with the demo admin account first.', 503);
  }

  const access = await resolveUserAccess(workspaceOwnerId, {
    id: session.id,
    email: session.email,
    name: session.name,
  });

  const authorized: AuthorizedSession = {
    ...session,
    workspaceOwnerId,
    permissions: access.permissions,
    roleId: access.roleId,
    roleName: access.roleName,
    isSuperAdmin: access.isSuperAdmin,
    isUnassigned: access.isUnassigned ?? false,
  };

  if (permission && !hasPermission(authorized.permissions, permission)) {
    return apiError('You do not have permission to perform this action.', 403);
  }

  return authorized;
}

export function isApiGuardResponse(
  value: SessionUser | AuthorizedSession | Response,
): value is Response {
  return value instanceof Response;
}
