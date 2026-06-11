import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { assignUserRole, listUserRoleAssignments } from '@/lib/firestore/user-role-assignments';
import { apiError } from '@/lib/http/api-error';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { assignUserRoleSchema } from '@/lib/validation/roles';

export async function GET() {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_ASSIGN);
  if (isApiGuardResponse(session)) return session;

  try {
    const assignments = await listUserRoleAssignments(session.workspaceOwnerId);
    return NextResponse.json({ assignments });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load assignments.', 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_ASSIGN);
  if (isApiGuardResponse(session)) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = assignUserRoleSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const assignment = await assignUserRole(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ assignment }, { status: 201 });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to assign role.', 500);
  }
}
