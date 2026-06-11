import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { deleteReport, getReport, updateReport } from '@/lib/firestore/reports';
import { apiError } from '@/lib/http/api-error';
import { updateReportSchema } from '@/lib/validation/reports';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.REPORTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const report = await getReport(session.workspaceOwnerId, id);
    if (!report) return apiError('Report not found.', 404);
    return NextResponse.json({ report });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load report.', 500);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.REPORTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = updateReportSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  if (Object.keys(parsed.data).length === 0) {
    return apiError('No fields to update.', 400);
  }

  try {
    const report = await updateReport(session.workspaceOwnerId, id, parsed.data);
    if (!report) return apiError('Report not found.', 404);
    return NextResponse.json({ report });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to update report.', 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.REPORTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const removed = await deleteReport(session.workspaceOwnerId, id);
    if (!removed) return apiError('Report not found.', 404);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to delete report.', 500);
  }
}
