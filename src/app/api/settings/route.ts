import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import {
  createAppSettings,
  getAppSettings,
  listTeamMembers,
  resetAppSettings,
  updateAppSettings,
} from '@/lib/firestore/settings';
import { apiError } from '@/lib/http/api-error';
import { createAppSettingsSchema, updateAppSettingsSchema } from '@/lib/validation/settings';

export async function GET() {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_VIEW);
  if (isApiGuardResponse(session)) return session;

  try {
    const [settings, team] = await Promise.all([
      getAppSettings(session.workspaceOwnerId),
      listTeamMembers(session.workspaceOwnerId),
    ]);
    return NextResponse.json({ settings, team });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load settings.', 500);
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

  const parsed = createAppSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const settings = await createAppSettings(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ settings }, { status: 201 });
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Failed to create settings.';
    const status = message.includes('already exist') ? 409 : 500;
    return apiError(message, status);
  }
}

export async function PATCH(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_EDIT);
  if (isApiGuardResponse(session)) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = updateAppSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update.', 400);
  }

  try {
    const settings = await updateAppSettings(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ settings });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to update settings.', 500);
  }
}

export async function DELETE() {
  const session = await requireAuthorizedSession(PERMISSIONS.SETTINGS_EDIT);
  if (isApiGuardResponse(session)) return session;

  try {
    const settings = await resetAppSettings(session.workspaceOwnerId);
    return NextResponse.json({ settings });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to reset settings.', 500);
  }
}
