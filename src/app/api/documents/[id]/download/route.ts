import { NextRequest, NextResponse } from 'next/server';

import { isApiGuardResponse, requireAuthorizedSession } from '@/lib/auth/api-guard';
import { PERMISSIONS } from '@/lib/rbac/permissions';
import { getDocumentWithDownloadUrl } from '@/lib/firestore/documents';
import { apiError } from '@/lib/http/api-error';

export const runtime = 'nodejs';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await requireAuthorizedSession(PERMISSIONS.DOCUMENTS_VIEW);
  if (isApiGuardResponse(session)) return session;

  const { id } = await context.params;
  try {
    const result = await getDocumentWithDownloadUrl(session.workspaceOwnerId, id);
    if (!result) return apiError('Document not found.', 404);
    if (!result.downloadUrl) return apiError('This document has no uploaded file.', 404);
    return NextResponse.redirect(result.downloadUrl);
  } catch (e) {
    return apiError(e instanceof Error ? e.message : 'Failed to download document.', 500);
  }
}
