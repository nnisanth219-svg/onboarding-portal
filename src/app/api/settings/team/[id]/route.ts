import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { deleteTeamMember, getTeamMember, updateTeamMember } from '@/lib/firestore/settings';
import { apiError } from '@/lib/http/api-error';
import { updateTeamMemberSchema } from '@/lib/validation/settings';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_EDIT);
  if (isApiGuardResponse(session)) return session;
  const { id } = await context.params;
  try {
    const member = await getTeamMember(session.workspaceOwnerId, id);
    if (!member) return apiError('Team member not found.', 404);
    return NextResponse.json({ member });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load team member.', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_EDIT);
  if (isApiGuardResponse(session)) return session;
  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }
  const parsed = updateTeamMemberSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }
  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update.', 400);
  }
  try {
    const member = await updateTeamMember(session.workspaceOwnerId, id, parsed.data);
    if (!member) return apiError('Team member not found.', 404);
    return NextResponse.json({ member });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to update team member.', 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_EDIT);
  if (isApiGuardResponse(session)) return session;
  const { id } = await context.params;
  try {
    const removed = await deleteTeamMember(session.workspaceOwnerId, id);
    if (!removed) return apiError('Team member not found.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to delete team member.', 500);
  }
}
