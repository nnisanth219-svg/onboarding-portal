import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import {
  deleteUserRoleAssignment,
  getUserRoleAssignment,
  updateUserRoleAssignment,
} from '@/lib/firestore/user-role-assignments';
import { apiError } from '@/lib/http/api-error';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { updateUserRoleAssignmentSchema } from '@/lib/validation/roles';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_ASSIGN);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const assignment = await getUserRoleAssignment(session.workspaceOwnerId, id);
    if (!assignment) return apiError('Assignment not found.', 404);
    return NextResponse.json({ assignment });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load assignment.', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_ASSIGN);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = updateUserRoleAssignmentSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const assignment = await updateUserRoleAssignment(session.workspaceOwnerId, id, parsed.data);
    if (!assignment) return apiError('Assignment not found.', 404);
    return NextResponse.json({ assignment });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to update assignment.', 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_ASSIGN);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const removed = await deleteUserRoleAssignment(session.workspaceOwnerId, id);
    if (!removed) return apiError('Assignment not found.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to delete assignment.', 500);
  }
}
