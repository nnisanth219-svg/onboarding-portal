import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { createTeamMember, listTeamMembers } from '@/lib/firestore/settings';
import { apiError } from '@/lib/http/api-error';
import { createTeamMemberSchema } from '@/lib/validation/settings';

export async function GET() {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_EDIT);
  if (isApiGuardResponse(session)) return session;

  try {
    return NextResponse.json({ team: await listTeamMembers(session.workspaceOwnerId) });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load team.', 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_EDIT);
  if (isApiGuardResponse(session)) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = createTeamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const member = await createTeamMember(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ member }, { status: 201 });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to add team member.', 500);
  }
}
