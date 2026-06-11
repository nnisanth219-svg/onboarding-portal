import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { createReport, listReports } from '@/lib/firestore/reports';
import { apiError } from '@/lib/http/api-error';
import { createReportSchema, listReportsQuerySchema } from '@/lib/validation/reports';

export async function GET(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.REPORTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const params = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = listReportsQuerySchema.safeParse(params);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid query.', 400);
  }

  try {
    const reports = await listReports(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ reports });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to load reports.', 500);
  }
}

export async function POST(request: NextRequest) {
  const session = await requireAuthorizedSession(PERMISSIONS.REPORTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError('Invalid JSON body.', 400);
  }

  const parsed = createReportSchema.safeParse(body);
  if (!parsed.success) {
    return apiError(parsed.error.errors[0]?.message ?? 'Invalid request.', 400);
  }

  try {
    const report = await createReport(session.workspaceOwnerId, parsed.data);
    return NextResponse.json({ report }, { status: 201 });
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to create report.', 500);
  }
}
