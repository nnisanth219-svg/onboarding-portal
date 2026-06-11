import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { createRole, listRoles } from '@/lib/firestore/roles';
import { apiError } from '@/lib/http/api-error';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { createRoleSchema } from '@/lib/validation/roles';

export async function GET() {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_VIEW);
  if (isApiGuardResponse(session)) return session;

  try {
    const roles = await listRoles(session.workspaceOwnerId);
    return NextResponse.json({ roles });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load roles.', 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.ROLES_CREATE);
  if (isApiGuardResponse(session)) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = createRoleSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const role = await createRole(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ role }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create role.';
    const status = message.includes('already exists') ? 409 : 500;
    return apiError(message, status);
  }
}
