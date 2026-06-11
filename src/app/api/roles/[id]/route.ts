import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { deleteRole, getRole, updateRole } from '@/lib/firestore/roles';
import { apiError } from '@/lib/http/api-error';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { updateRoleSchema } from '@/lib/validation/roles';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const role = await getRole(session.workspaceOwnerId, id);
    if (!role) return apiError('Role not found.', 404);
    return NextResponse.json({ role });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load role.', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_EDIT);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = updateRoleSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update.', 400);
  }

  try {
    const role = await updateRole(session.workspaceOwnerId, id, parsed.data);
    if (!role) return apiError('Role not found.', 404);
    return NextResponse.json({ role });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to update role.';
    const status = message.includes('cannot be') ? 403 : 500;
    return apiError(message, status);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_DELETE);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const removed = await deleteRole(session.workspaceOwnerId, id);
    if (!removed) return apiError('Role not found.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to delete role.';
    const status = message.includes('cannot') ? 403 : 500;
    return apiError(message, status);
  }
}
